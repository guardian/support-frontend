import { GuAlarm } from '@guardian/cdk/lib/constructs/cloudwatch';
import type { GuStackProps } from '@guardian/cdk/lib/constructs/core';
import { GuStack } from '@guardian/cdk/lib/constructs/core';
import type { App } from 'aws-cdk-lib';
import { Duration } from 'aws-cdk-lib';
import {
	AccessLogFormat,
	AwsIntegration,
	EndpointType,
	LogGroupLogDestination,
	PassthroughBehavior,
	ResponseType,
	RestApi,
} from 'aws-cdk-lib/aws-apigateway';
import type { JsonSchema } from 'aws-cdk-lib/aws-apigateway';
import { CfnApiMapping, DomainName } from 'aws-cdk-lib/aws-apigatewayv2';
import { Certificate } from 'aws-cdk-lib/aws-certificatemanager';
import {
	ComparisonOperator,
	MathExpression,
	Metric,
	TreatMissingData,
} from 'aws-cdk-lib/aws-cloudwatch';
import {
	Effect,
	PolicyStatement,
	Role,
	ServicePrincipal,
} from 'aws-cdk-lib/aws-iam';
import { LogGroup, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { CfnRecordSet } from 'aws-cdk-lib/aws-route53';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
// Generated from the zod schema in support-lambdas/bigquery-acquisitions-publisher
import requestSchema from './acquisition-events-api-request-schema.json';

export interface AcquisitionEventsApiProps extends GuStackProps {
	stack: string;
	stage: string;
	certificateId: string;
	domainName: string;
	hostedZoneName: string;
	hostedZoneId: string;
}

export class AcquisitionEventsApi extends GuStack {
	constructor(scope: App, id: string, props: AcquisitionEventsApiProps) {
		super(scope, id, props);

		const app = 'acquisition-events-api';
		const apiName = `acquisitions-eventbridge-api-${this.stage}`;

		// ---- Alarms ---- //
		const alarmName = (shortDescription: string) =>
			`ACQUISITION-EVENTS-API-CDK- ${this.stage} ${shortDescription}`;

		const alarmDescription = (description: string) =>
			`Impact - ${description}. Follow the process in https://docs.google.com/document/d/1_3El3cly9d7u_jPgTcRjLxmdG2e919zCLvmcFCLOYAk/edit`;

		const apiGatewayMetric = (metricName: string, statistic: string) =>
			new Metric({
				metricName,
				namespace: 'AWS/ApiGateway',
				statistic,
				period: Duration.minutes(15),
				dimensionsMap: { ApiName: apiName },
			});

		// Temporary while request body validation beds in: alert if a meaningful
		// share of requests is rejected, e.g. an app release sending a value the
		// schema doesn't allow. Remove once validation has proved stable.
		new GuAlarm(this, 'ApiGateway4XXRateAlarm', {
			app,
			alarmName: alarmName('API gateway 4XX response rate'),
			alarmDescription: alarmDescription(
				'More than 5% of Acquisition Events API requests were rejected with a 4XX. Check the access logs for validation errors',
			),
			evaluationPeriods: 1,
			threshold: 5,
			snsTopicName: `alarms-handler-topic-${this.stage}`,
			actionsEnabled: this.stage === 'PROD',
			comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
			treatMissingData: TreatMissingData.NOT_BREACHING,
			// Ignore low-traffic periods so a handful of junk requests can't trigger it
			metric: new MathExpression({
				expression: 'IF(requests >= 10, 100 * errors / requests, 0)',
				label: '4XX error rate (%)',
				period: Duration.minutes(15),
				usingMetrics: {
					errors: apiGatewayMetric('4XXError', 'Sum'),
					// AWS documents SampleCount, not Sum, as the statistic for Count
					requests: apiGatewayMetric('Count', 'SampleCount'),
				},
			}),
		});

		// ---- DNS ---- //
		const certificateArn = `arn:aws:acm:eu-west-1:${this.account}:certificate/${props.certificateId}`;

		const domainName = new DomainName(this, 'DomainName', {
			domainName: props.domainName,
			certificate: Certificate.fromCertificateArn(this, 'cert', certificateArn),
		});

		new CfnRecordSet(this, 'DNSRecord', {
			name: props.domainName,
			type: 'CNAME',
			hostedZoneId: props.hostedZoneId,
			ttl: '120',
			resourceRecords: [domainName.regionalDomainName],
		});

		const eventBusArn = `arn:aws:events:eu-west-1:865473395570:event-bus/acquisitions-bus-${props.stage}`;

		const apiRole = new Role(this, 'EventBridgeIntegrationRole', {
			assumedBy: new ServicePrincipal('apigateway.amazonaws.com'),
		});

		apiRole.addToPolicy(
			new PolicyStatement({
				effect: Effect.ALLOW,
				resources: [eventBusArn],
				actions: ['events:PutEvents'],
			}),
		);

		const accessLogGroup = new LogGroup(this, 'AccessLogs', {
			logGroupName: `/aws/apigateway/${apiName}/access-logs`,
			retention: RetentionDays.TWO_WEEKS,
		});

		const restApi = new RestApi(this, 'AcquisitionEventsRestApi', {
			restApiName: apiName,
			endpointTypes: [EndpointType.REGIONAL],
			// The account-level API Gateway CloudWatch role is already set in this account
			cloudWatchRole: false,
			deployOptions: {
				stageName: props.stage,
				accessLogDestination: new LogGroupLogDestination(accessLogGroup),
				// validationErrorString isn't JSON-escaped, so lines with validation
				// errors may not parse as JSON in Logs Insights
				accessLogFormat: AccessLogFormat.custom(
					JSON.stringify({
						requestId: '$context.requestId',
						requestTime: '$context.requestTime',
						ip: '$context.identity.sourceIp',
						userAgent: '$context.identity.userAgent',
						httpMethod: '$context.httpMethod',
						resourcePath: '$context.resourcePath',
						status: '$context.status',
						responseLength: '$context.responseLength',
						responseLatency: '$context.responseLatency',
						integrationStatus: '$context.integration.status',
						integrationLatency: '$context.integration.latency',
						errorResponseType: '$context.error.responseType',
						errorMessage: '$context.error.message',
						wafResponseCode: '$context.wafResponseCode',
						wafStatus: '$context.waf.status',
						wafLatency: '$context.waf.latency',
						webAclArn: '$context.webaclArn',
						validationErrors: '$context.error.validationErrorString',
					}),
				),
			},
		});

		// Preserve the HTTP API mapping's construct path so CloudFormation updates it in place.
		const legacyApi = new Construct(this, apiName);
		const legacyStage = new Construct(legacyApi, 'DefaultStage');
		const legacyMapping = new Construct(
			legacyStage,
			`${domainName.toString()}undefined`,
		);
		const mapping = new CfnApiMapping(legacyMapping, 'Resource', {
			apiId: restApi.restApiId,
			domainName: domainName.name,
			stage: restApi.deploymentStage.stageName,
		});
		mapping.node.addDependency(restApi.deploymentStage);

		const requestTemplate = `{
  "Entries": [{
    "Source": "ApiGateway",
    "DetailType": "AcquisitionsEvent",
    "Detail": "$util.escapeJavaScript($input.body).replaceAll("\\\\'", "'")",
    "EventBusName": "${eventBusArn}"
  }]
}`;
		const integration = new AwsIntegration({
			service: 'events',
			action: 'PutEvents',
			options: {
				credentialsRole: apiRole,
				timeout: Duration.seconds(10),
				passthroughBehavior: PassthroughBehavior.NEVER,
				requestParameters: {
					'integration.request.header.X-Amz-Target': "'AWSEvents.PutEvents'",
					'integration.request.header.Content-Type':
						"'application/x-amz-json-1.1'",
				},
				requestTemplates: {
					'application/json': requestTemplate,
					'application/x-www-form-urlencoded': requestTemplate,
					'text/plain': requestTemplate,
				},
				integrationResponses: [
					{ statusCode: '200', selectionPattern: '2\\d{2}' },
					{ statusCode: '400', selectionPattern: '4\\d{2}' },
					{ statusCode: '500' },
				],
			},
		});
		const requestModel = restApi.addModel('AcquisitionEventModel', {
			contentType: 'application/json',
			schema: requestSchema as JsonSchema,
		});
		const requestValidator = restApi.addRequestValidator(
			'AcquisitionEventBodyValidator',
			{ validateRequestBody: true },
		);
		// Validation details are deliberately not returned to callers; they're
		// recorded in the access logs instead. This mirrors API Gateway's default
		// response, but is defined explicitly because removing a gateway response
		// only takes effect after a further deployment.
		restApi.addGatewayResponse('BadRequestBody', {
			type: ResponseType.BAD_REQUEST_BODY,
			statusCode: '400',
			responseHeaders: { 'Content-Type': "'application/json'" },
			templates: {
				'application/json': '{"message":$context.error.messageString}',
			},
		});
		const methodOptions = {
			requestValidator,
			// iOS sends JSON bodies without a Content-Type, so URLSession defaults to form-urlencoded
			requestModels: {
				'application/json': requestModel,
				'application/x-www-form-urlencoded': requestModel,
				'text/plain': requestModel,
			},
			methodResponses: [
				{ statusCode: '200' },
				{ statusCode: '400' },
				{ statusCode: '500' },
			],
		};
		restApi.root.addMethod('POST', integration, methodOptions);
		restApi.root
			.addResource('acquisition')
			.addMethod('POST', integration, methodOptions);

		new StringParameter(this, 'WafApiGatewayArnParameter', {
			parameterName: `/infosec/waf/services/${props.stage}/${app}-api-gateway-arn`,
			stringValue: `arn:${this.partition}:apigateway:${this.region}::/restapis/${restApi.restApiId}/stages/${restApi.deploymentStage.stageName}`,
		}).node.addDependency(restApi.deploymentStage);
	}
}

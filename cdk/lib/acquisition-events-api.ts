import { GuAlarm } from '@guardian/cdk/lib/constructs/cloudwatch';
import type { GuStackProps } from '@guardian/cdk/lib/constructs/core';
import { GuStack } from '@guardian/cdk/lib/constructs/core';
import type { App } from 'aws-cdk-lib';
import { Duration } from 'aws-cdk-lib';
import {
	AwsIntegration,
	EndpointType,
	PassthroughBehavior,
	RestApi,
} from 'aws-cdk-lib/aws-apigateway';
import {
	CfnApiMapping,
	CfnIntegration,
	CfnRoute,
	DomainName,
	HttpApi,
} from 'aws-cdk-lib/aws-apigatewayv2';
import { Certificate } from 'aws-cdk-lib/aws-certificatemanager';
import { ComparisonOperator, Metric } from 'aws-cdk-lib/aws-cloudwatch';
import {
	Effect,
	PolicyStatement,
	Role,
	ServicePrincipal,
} from 'aws-cdk-lib/aws-iam';
import { CfnRecordSet } from 'aws-cdk-lib/aws-route53';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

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

		// ---- Alarms ---- //
		const alarmName = (shortDescription: string) =>
			`ACQUISITION-EVENTS-API-CDK- ${this.stage} ${shortDescription}`;

		const alarmDescription = (description: string) =>
			`Impact - ${description}. Follow the process in https://docs.google.com/document/d/1_3El3cly9d7u_jPgTcRjLxmdG2e919zCLvmcFCLOYAk/edit`;

		new GuAlarm(this, 'ApiGateway4XXAlarmCDK', {
			app,
			alarmName: alarmName('API gateway 4XX response'),
			alarmDescription: alarmDescription(
				'Acquisition Events API received an invalid request',
			),
			evaluationPeriods: 1,
			threshold: 1,
			snsTopicName: `alarms-handler-topic-${this.stage}`,
			actionsEnabled: this.stage === 'PROD',
			comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
			metric: new Metric({
				metricName: '4XXError',
				namespace: 'AWS/ApiGateway',
				statistic: 'Sum',
				period: Duration.seconds(300),
				dimensionsMap: {
					ApiName:
						this.stage === 'CODE'
							? `acquisitions-eventbridge-api-${this.stage}`
							: `${app}-${this.stage}`,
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

		if (props.stage === 'CODE') {
			const restApi = new RestApi(this, 'AcquisitionEventsRestApi', {
				restApiName: `acquisitions-eventbridge-api-${props.stage}`,
				endpointTypes: [EndpointType.REGIONAL],
				cloudWatchRole: false,
				deployOptions: { stageName: props.stage },
			});

			// Keep the existing mapping resource so CloudFormation updates it in place.
			const mapping = new CfnApiMapping(this, 'RestApiMapping', {
				apiId: restApi.restApiId,
				domainName: domainName.name,
				stage: restApi.deploymentStage.stageName,
			});
			mapping.overrideLogicalId(
				'acquisitionseventbridgeapiCODEDefaultStageAcquisitionEventsAPICODEDomainNameundefined4F0D5A11',
			);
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
			const methodOptions = {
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
			return;
		}

		const httpApi = new HttpApi(
			this,
			`acquisitions-eventbridge-api-${props.stage}`,
			{
				defaultDomainMapping: {
					domainName: domainName,
				},
			},
		);

		const eventBridgeIntegration = new CfnIntegration(
			this,
			'EventBridgeIntegration',
			{
				apiId: httpApi.httpApiId,
				integrationType: 'AWS_PROXY',
				integrationSubtype: 'EventBridge-PutEvents',
				credentialsArn: apiRole.roleArn,
				requestParameters: {
					Source: 'ApiGateway',
					DetailType: 'AcquisitionsEvent',
					Detail: '$request.body',
					EventBusName: eventBusArn,
				},
				payloadFormatVersion: '1.0',
				timeoutInMillis: 10000,
			},
		);

		// Routes
		new CfnRoute(this, 'AcquisitionRoute', {
			apiId: httpApi.httpApiId,
			routeKey: 'POST /acquisition',
			target: `integrations/${eventBridgeIntegration.ref}`,
		});

		new CfnRoute(this, 'FallbackRoute', {
			apiId: httpApi.httpApiId,
			routeKey: 'POST /',
			target: `integrations/${eventBridgeIntegration.ref}`,
		});
	}
}

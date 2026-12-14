import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { AcquisitionEventsApi } from './acquisition-events-api';

describe('The Acquisition Events API stack', () => {
	it('matches the snapshot', () => {
		const app = new App();
		const codeStack = new AcquisitionEventsApi(
			app,
			'Acquisition-Events-API-CODE',
			{
				stack: 'support',
				stage: 'CODE',
				certificateId: 'b384a6a0-2f54-4874-b99b-96eeff96c009',
				domainName: 'acquisition-events-code.support.guardianapis.com',
				hostedZoneName: 'support.guardianapis.com.',
				hostedZoneId: 'Z3KO35ELNWZMSX',
			},
		);
		const prodStack = new AcquisitionEventsApi(
			app,
			'Acquisition-Events-API-PROD',
			{
				stack: 'support',
				stage: 'PROD',
				certificateId: 'b384a6a0-2f54-4874-b99b-96eeff96c009',
				domainName: 'acquisition-events.support.guardianapis.com',
				hostedZoneName: 'support.guardianapis.com.',
				hostedZoneId: 'Z3KO35ELNWZMSX',
			},
		);

		expect(Template.fromStack(codeStack).toJSON()).toMatchSnapshot();
		expect(Template.fromStack(prodStack).toJSON()).toMatchSnapshot();
	});

	it.each([
		[
			'CODE',
			'acquisitionseventbridgeapiCODEDefaultStageAcquisitionEventsAPICODEDomainNameundefined4F0D5A11',
		],
		[
			'PROD',
			'acquisitionseventbridgeapiPRODDefaultStageAcquisitionEventsAPIPRODDomainNameundefined36D98266',
		],
	])(
		'publishes the %s REST stage and preserves both routes',
		(stage, mappingId) => {
			const stack = new AcquisitionEventsApi(
				new App(),
				`Acquisition-Events-API-${stage}`,
				{
					stack: 'support',
					stage,
					certificateId: 'b384a6a0-2f54-4874-b99b-96eeff96c009',
					domainName: `acquisition-events-${stage.toLowerCase()}.support.guardianapis.com`,
					hostedZoneName: 'support.guardianapis.com.',
					hostedZoneId: 'Z3KO35ELNWZMSX',
				},
			);
			const template = Template.fromStack(stack);
			template.resourceCountIs('AWS::ApiGateway::RestApi', 1);
			template.resourceCountIs('AWS::ApiGatewayV2::Api', 0);
			template.resourceCountIs('AWS::ApiGateway::Method', 2);
			template.hasResourceProperties('AWS::ApiGateway::Resource', {
				PathPart: 'acquisition',
			});
			template.hasResourceProperties('AWS::ApiGateway::Method', {
				HttpMethod: 'POST',
				Integration: Match.objectLike({
					IntegrationHttpMethod: 'POST',
					Type: 'AWS',
					RequestParameters: {
						'integration.request.header.X-Amz-Target': "'AWSEvents.PutEvents'",
						'integration.request.header.Content-Type':
							"'application/x-amz-json-1.1'",
					},
					RequestTemplates: Match.objectLike({
						'application/json': Match.stringLikeRegexp('AcquisitionsEvent'),
						'application/x-www-form-urlencoded':
							Match.stringLikeRegexp('AcquisitionsEvent'),
					}),
				}),
			});
			template.hasResourceProperties('AWS::SSM::Parameter', {
				Name: `/infosec/waf/services/${stage}/acquisition-events-api-api-gateway-arn`,
				Value: Match.objectLike({
					'Fn::Join': Match.arrayWith([
						Match.arrayWith([
							Match.stringLikeRegexp('::/restapis/'),
							Match.stringLikeRegexp('/stages/'),
						]),
					]),
				}),
			});
			template.hasResourceProperties('AWS::ApiGatewayV2::ApiMapping', {
				Stage: { Ref: Match.stringLikeRegexp(`DeploymentStage${stage}`) },
			});
			expect(
				Object.keys(template.findResources('AWS::ApiGatewayV2::ApiMapping')),
			).toEqual([mappingId]);
		},
	);
});

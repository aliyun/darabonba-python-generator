import os

from alibabacloud_ecs20140526.client import Client
from alibabacloud_ecs20140526.models import DescribeRegionsRequest
from alibabacloud_tea_openapi.utils_models import Config

client = Client(Config(
    endpoint=os.environ['ECS_TEST_ENDPOINT'], protocol='HTTP', region_id='cn-hangzhou',
    access_key_id='example', access_key_secret='example-secret',
))
response = client.describe_regions(DescribeRegionsRequest())
if response.body.request_id != 'local-ecs-test':
    raise RuntimeError('unexpected response')

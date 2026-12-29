# -*- coding: utf-8 -*-
# This file is auto-generated, don't edit it. Thanks.
from __future__ import annotations

import builtins as _builtins
import importlib as _importlib

from typing import Dict

from alibabacloud_tea_openapi import models as open_api_models
from alibabacloud_tea_openapi.client import Client as OpenApiClient



def _get_product_version(package_name):
  try:
    return _importlib.import_module('importlib.metadata').version(package_name) or 'u'
  except ImportError:
    try:
      return _importlib.import_module('pkg_resources').get_distribution(package_name).version or 'u'
    except Exception:
      pass
  except Exception:
    pass
  try:
    return _importlib.import_module(__package__).__version__ or 'u'
  except Exception:
    return 'u'

class Client(OpenApiClient):
    _endpoint: str = None
    _region_id: str = None
    _endpoint_rule: str = None
    _network: str = None
    _suffix: str = None
    _endpoint_map: Dict[str, str] = None

    def __init__(
        self,
        config: open_api_models.Config,
    ):
        super().__init__(config)
        _endpoint_source = _builtins.getattr(self, '_endpoint', None)
        self._endpoint = self.get_endpoint('ecs', self._region_id, self._endpoint_rule, self._network, self._suffix, self._endpoint_map, self._endpoint)
        if _builtins.getattr(self, '_attribute_map', None) is not None:
            if self._attribute_map.key is None:
                self._attribute_map.key = {}
            self._attribute_map.key['productVersion'] = _get_product_version("tea_python_tests")
            if not _builtins.getattr(self, '_endpoint', None):
                self._attribute_map.key['endpointSource'] = 'u'
            elif _builtins.getattr(self, '_endpoint', None) != _endpoint_source:
                self._attribute_map.key['endpointSource'] = 'l'
            else:
                self._attribute_map.key['endpointSource'] = 'p'

    def get_endpoint(
        self,
        product_id: str,
        region_id: str,
        endpoint_rule: str,
        network: str,
        suffix: str,
        endpoint_map: Dict[str, str],
        endpoint: str,
    ) -> str:
        return endpoint

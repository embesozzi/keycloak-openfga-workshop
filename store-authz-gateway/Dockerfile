# Store Authorization Gateway: Apache APISIX with the AuthZEN plugin
# (https://github.com/twogenidentity/apisix-authzen), the Policy Enforcement Point (PEP).
# OpenFGA is the Policy Decision Point (PDP), called with the OpenID AuthZEN evaluation API.
ARG APISIX_VERSION=3.21.0-debian

FROM alpine:3.22 AS plugin
ARG AUTHZEN_PLUGIN_VERSION=0.0.5
RUN apk add --no-cache curl ca-certificates
RUN curl -fsSL -o /authzen.lua \
      "https://raw.githubusercontent.com/twogenidentity/apisix-authzen/v${AUTHZEN_PLUGIN_VERSION}/apisix-plugins/authzen.lua" \
    && test -s /authzen.lua

FROM apache/apisix:${APISIX_VERSION}
COPY --from=plugin /authzen.lua /usr/local/apisix/apisix/plugins/authzen.lua
COPY config.yml /usr/local/apisix/conf/config.yaml
COPY routes.yml /usr/local/apisix/conf/apisix.yaml

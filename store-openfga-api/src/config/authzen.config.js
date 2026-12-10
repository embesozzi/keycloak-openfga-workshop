module.exports = {
	// OpenID AuthZEN Policy Decision Point (PDP): OpenFGA with the authzen experimental
	pdpUrl: process.env.AUTHZEN_PDP_URL || "http://openfga:8080",
	pdpApiKey: process.env.AUTHZEN_PDP_API_KEY,
	// OpenFGA serves AuthZEN per store: <pdpUrl>/stores/<store id>/access/v1/evaluation
	storeName: process.env.OPENFGA_STORE_NAME || "keycloak",
	timeoutMs: Number(process.env.AUTHZEN_PDP_TIMEOUT_MS || 3000)
}

// Authorization with OpenID AuthZEN (https://openid.net/specs/authorization-api-1_0.html):
// the API is the Policy Enforcement Point (PEP), OpenFGA is the Policy Decision Point (PDP).
const config = require("../config/authzen.config.js");

const headers = () => ({
    "Content-Type": "application/json",
    ...(config.pdpApiKey && { Authorization: `Bearer ${config.pdpApiKey}` })
});

// OpenFGA serves the AuthZEN API per store: find the store of the Keycloak extension by name
let evaluationUrl;
const getEvaluationUrl = async () => {
    if (evaluationUrl) return evaluationUrl;
    const response = await fetch(`${config.pdpUrl}/stores`, {
        headers: headers(),
        signal: AbortSignal.timeout(config.timeoutMs)
    });
    if (!response.ok) throw new Error(`PDP returned ${response.status} listing stores`);
    const { stores } = await response.json();
    const store = stores.find((s) => s.name === config.storeName);
    if (!store) throw new Error(`Store '${config.storeName}' not found`);
    console.log(`[Store API] AuthZEN PDP store name: ${store.name} id: ${store.id}`);
    evaluationUrl = `${config.pdpUrl}/stores/${store.id}/access/v1/evaluation`;
    return evaluationUrl;
};

// Returns the PDP decision; fails closed (false) on any error
const evaluate = async ({ subject, action, resource, context = {} }) => {
    try {
        const response = await fetch(await getEvaluationUrl(), {
            method: "POST",
            headers: headers(),
            body: JSON.stringify({ subject, action, resource, context }),
            signal: AbortSignal.timeout(config.timeoutMs)
        });
        if (!response.ok) {
            console.log(`[Store API] AuthZEN PDP returned ${response.status}: ${await response.text()}`);
            return false;
        }
        const { decision } = await response.json();
        return decision === true;
    } catch (e) {
        console.log(`[Store API] AuthZEN evaluation failed: ${e.message}`);
        return false;
    }
};

// OpenFGA maps the request to the check user:<id> assignee role:<roleName>
const userHasRole = async (userId, roleName) => {
    const decision = await evaluate({
        subject: { type: "user", id: userId },
        action: { name: "assignee" },
        resource: { type: "role", id: roleName }
    });
    console.log(`[Store API] AuthZEN user: ${userId} role: ${roleName} decision: ${decision}`);
    return decision;
};

const checkUserHasRole = (roleName) => {
    return async (req, res, next) => {
        if (await userHasRole(req.userId, roleName)) {
            return next();
        }
        res.status(403).send();
    };
};

module.exports = {
    checkUserHasRole
};

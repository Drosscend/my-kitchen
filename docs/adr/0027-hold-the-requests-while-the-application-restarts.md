# Hold the requests while the application restarts

A deployment replaces the only container of the application. Traefik forgets its route until the new one is healthy, and answered with its own bare 502 and 404. The domain therefore points to a Caddy in the same stack, which a deployment leaves running: it holds a request for up to ten seconds and hands it over once the application accepts connections, so a deployment is a slow answer rather than an error. Past ten seconds it serves `proxy/maintenance.html`, with a 503, which asks for `/up` every two seconds and reloads the address once it answers. A browser that kept the shopping list opens it instead ([ADR 0026](0026-play-the-server-while-it-cannot-be-reached.md)).

An error page in Traefik was left out: its configuration is shared by every project of the server. So were two replicas during a deployment: Dokploy only offers them through Swarm, which does not build images, and every migration would have to suit the previous code.

The page carries its texts itself, outside `resources/lang`, as it shows when the application is down. It follows the language of the address, then that of the browser: a language added to the application is added there too.

The MCP server declares that its list of tools never changes. Clients otherwise keep a stream open to hear about it, and Docker had to kill the application after ten seconds at most deployments.

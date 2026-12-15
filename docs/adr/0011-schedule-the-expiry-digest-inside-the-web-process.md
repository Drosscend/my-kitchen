# Schedule the expiry digest inside the web process

`@adonisjs/queue` needs Redis or Lucid and a worker, and the application has neither, as a single Dokploy service. The daily digest is a `croner` job preloaded in the web environment only, so tests and Ace commands never start it, and `protect` skips a run while the last one is going. One replica keeps the run unique. A missed run is not caught up: the next digest compares each batch with its last notice, so nothing is lost.

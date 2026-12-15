# Web push without a third party service

Alerts reach devices through the standard Web Push protocol: `web-push` signs each message with the application's VAPID keys and posts it to the browser's push service, with no provider or account in between. The VAPID pair must never change, since every subscription is bound to it. Push stays off until both keys are set. A push never fails the action behind it: a device answering 404 or 410 is deleted, any other failure is logged.

import type { PushServiceRefusedError } from '#notifications/actions/add_push_device';
import type { SendTestPushError } from '#notifications/actions/send_test_push';

type NotificationError = PushServiceRefusedError | SendTestPushError;

export const notificationErrorMessages = {
	push_service_refused: "Cet appareil n'a pas pu être ajouté, réessaie plus tard",
	push_device_not_found: 'Appareil introuvable',
	push_device_gone: "Cet appareil n'accepte plus les notifications, il a été retiré",
	push_failed: "La notification n'a pas pu partir, réessaie plus tard",
} satisfies Record<NotificationError['type'], string>;

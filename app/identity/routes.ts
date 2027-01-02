import router from '@adonisjs/core/services/router';
import { middleware } from '#start/kernel';
import {
	accountThrottle,
	emailCodeThrottle,
	guestThrottle,
	mailThrottle,
	passwordThrottle,
	signupThrottle,
} from '#start/limiter';

const LoginController = () => import('#app/identity/controllers/login_controller');
const RegisterUserController = () => import('#app/identity/controllers/register_user_controller');
const LogoutController = () => import('#app/identity/controllers/logout_controller');
const SignOutDeviceController = () => import('#app/identity/controllers/sign_out_device_controller');
const SignOutOtherDevicesController = () => import('#app/identity/controllers/sign_out_other_devices_controller');
const AccountConnectionController = () => import('#app/identity/controllers/account_connection_controller');
const AccountDevicesController = () => import('#app/identity/controllers/account_devices_controller');
const AccountAssistantsController = () => import('#app/identity/controllers/account_assistants_controller');
const AccountController = () => import('#app/identity/controllers/account_controller');
const UpdateProfileController = () => import('#app/identity/controllers/update_profile_controller');
const ChooseAvatarController = () => import('#app/identity/controllers/choose_avatar_controller');
const RequestEmailChangeController = () => import('#app/identity/controllers/request_email_change_controller');
const ChangePasswordController = () => import('#app/identity/controllers/change_password_controller');
const DeleteAccountController = () => import('#app/identity/controllers/delete_account_controller');
const RevokeOAuthConnectionController = () => import('#app/identity/controllers/revoke_oauth_connection_controller');
const EnterEmailCodeController = () => import('#app/identity/controllers/enter_email_code_controller');
const SendEmailCodeController = () => import('#app/identity/controllers/send_email_code_controller');
const ConfirmEmailChangeController = () => import('#app/identity/controllers/confirm_email_change_controller');
const ForgotPasswordController = () => import('#app/identity/controllers/forgot_password_controller');
const ResetPasswordController = () => import('#app/identity/controllers/reset_password_controller');
const GoogleRedirectController = () => import('#app/identity/controllers/google_redirect_controller');
const GoogleCallbackController = () => import('#app/identity/controllers/google_callback_controller');
const GoogleLinkController = () => import('#app/identity/controllers/google_link_controller');
const UnlinkGoogleAccountController = () => import('#app/identity/controllers/unlink_google_account_controller');
const CreatePhoneSignInCodeController = () => import('#app/identity/controllers/create_phone_sign_in_code_controller');
const SignedInPhoneController = () => import('#app/identity/controllers/signed_in_phone_controller');
const PhoneSignInController = () => import('#app/identity/controllers/phone_sign_in_controller');
const InstallController = () => import('#app/identity/controllers/install_controller');

router
	.group(() => {
		router.get('signup', [RegisterUserController, 'render']).as('new_account.create');
		router.post('signup', [RegisterUserController, 'execute']).as('new_account.store').use(signupThrottle);
		router.get('login', [LoginController, 'render']).as('session.create');
		router.post('login', [LoginController, 'execute']).as('session.store').use([guestThrottle, accountThrottle]);
		router.get('forgot-password', [ForgotPasswordController, 'render']).as('password.forgot');
		router.post('forgot-password', [ForgotPasswordController, 'execute']).as('password.email').use(mailThrottle);
		router.get('reset-password/:token', [ResetPasswordController, 'render']).as('password.reset');
		router.post('reset-password', [ResetPasswordController, 'execute']).as('password.update').use(guestThrottle);
		router.get('auth/google/redirect', [GoogleRedirectController, 'execute']).as('google.redirect');
	})
	.use(middleware.guest());

router.get('auth/google/callback', [GoogleCallbackController, 'execute']).as('google.callback').use(guestThrottle);

/**
 * The link of an address change may be opened from a browser without a session.
 */
router.get('verify-email/:token', [ConfirmEmailChangeController, 'execute']).as('account.email.confirm');

/**
 * The phone may be signed in already, to the same account or to another one.
 */
router.get('phone/:token', [PhoneSignInController, 'render']).as('phone.show');

router.post('phone/:token', [PhoneSignInController, 'execute']).as('phone.sign_in').use(guestThrottle);

router
	.group(() => {
		router.get('verify-email', [EnterEmailCodeController, 'render']).as('verification.notice');
		router.post('verify-email', [EnterEmailCodeController, 'execute']).as('verification.enter').use(emailCodeThrottle);
		router.post('verify-email/send', [SendEmailCodeController, 'execute']).as('verification.send').use(mailThrottle);
		router.post('logout', [LogoutController, 'execute']).as('session.destroy');
	})
	.use(middleware.auth());

router
	.group(() => {
		router
			.group(() => {
				router.get('account', [AccountController, 'render']).as('account.show');
				router.get('account/profile', [UpdateProfileController, 'render']).as('account.profile.show');
				router.get('account/connection', [AccountConnectionController, 'render']).as('account.connection.show');
				router.get('account/devices', [AccountDevicesController, 'render']).as('account.devices.show');
				router.get('account/assistants', [AccountAssistantsController, 'render']).as('account.assistants.show');
			})
			.use(middleware.household());
		router.post('account/profile', [UpdateProfileController, 'execute']).as('account.profile.update');
		router.put('account/avatar', [ChooseAvatarController, 'execute']).as('account.avatar.update');
		router
			.post('account/email', [RequestEmailChangeController, 'execute'])
			.as('account.email.update')
			.use(mailThrottle);
		router
			.post('account/password', [ChangePasswordController, 'execute'])
			.as('account.password.update')
			.use(passwordThrottle);
		router.post('account/google', [GoogleLinkController, 'execute']).as('account.google.store');
		router.delete('account/google', [UnlinkGoogleAccountController, 'execute']).as('account.google.destroy');
		router.delete('account/devices', [SignOutOtherDevicesController, 'execute']).as('account.devices.destroy_others');
		router.delete('account/devices/:id', [SignOutDeviceController, 'execute']).as('account.devices.destroy');
		router.post('account/phone-code', [CreatePhoneSignInCodeController, 'execute']).as('account.phone_code.store');
		router.get('account/phone-code', [SignedInPhoneController, 'execute']).as('account.phone_code.show');
		router.get('install', [InstallController, 'render']).as('phone.install');
		router.delete('account', [DeleteAccountController, 'execute']).as('account.destroy').use(passwordThrottle);
		router
			.delete('account/oauth-connections/:id', [RevokeOAuthConnectionController, 'execute'])
			.as('account.oauth_connections.destroy');
	})
	.use([middleware.auth(), middleware.verified()]);

import mail from '@adonisjs/mail/services/main';
import SendMailJob from '#app/shared/jobs/send_mail_job';

mail.setMessenger(() => SendMailJob);

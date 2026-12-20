import { BaseMail } from '@adonisjs/mail'
import { appUrl } from '#config/app'

export default class HouseholdInvitationMail extends BaseMail {
  constructor(
    private readonly recipient: string,
    private readonly inviterName: string,
    private readonly householdName: string,
    private readonly url: string
  ) {
    super()
  }

  prepare() {
    const subject = `${this.inviterName} t'invite dans ${this.householdName}`

    this.message
      .to(this.recipient)
      .subject(subject)
      .htmlView('emails/household_invitation', {
        subject,
        preheader: 'Partagez le garde-manger, la liste de courses et les recettes.',
        logoUrl: `${appUrl}/email-logo.png`,
        inviterName: this.inviterName,
        householdName: this.householdName,
        url: this.url,
      })
      .text(
        [
          'Bonjour,',
          '',
          `${this.inviterName} t'invite à rejoindre ${this.householdName} sur Mon Garde-Manger, pour partager son garde-manger, sa liste de courses et ses recettes.`,
          '',
          "Pour voir l'invitation, ouvre ce lien :",
          this.url,
          '',
          "L'invitation est valable 7 jours. Sans compte, tu pourras en créer un depuis le lien.",
          `Si tu ne connais pas ${this.inviterName}, ignore ce message.`,
        ].join('\n')
      )
  }
}

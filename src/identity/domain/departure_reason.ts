export const DEPARTURE_REASONS = {
	unused: "Je n'utilise plus l'application",
	unfit: 'Elle ne correspond pas à mes besoins',
	tedious: "C'est trop long à remplir",
	curious: 'Je voulais juste regarder',
	other: 'Autre',
};

export type DepartureReason = keyof typeof DEPARTURE_REASONS;

import { Link } from '@adonisjs/inertia/react';
import { type ReactNode } from 'react';
import { type PublicPage, usePublicUrl } from '~/lib/public_url';

interface PublicLinkProps {
	page: PublicPage;
	hash?: string;
	className?: string;
	children?: ReactNode;
}

export function PublicLink({ page, hash = '', ...props }: PublicLinkProps) {
	const publicUrl = usePublicUrl();

	return <Link href={`${publicUrl(page)}${hash}`} {...props} />;
}

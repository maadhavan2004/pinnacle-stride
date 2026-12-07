import React from 'react';
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router-dom';

export type AppLinkProps = Omit<RouterLinkProps, 'to'> & {
  href?: string;
  to?: RouterLinkProps['to'];
};

export const Link: React.FC<AppLinkProps> = ({ href, to, ...props }) => {
  return <RouterLink to={to ?? href ?? '/'} {...props} />;
};

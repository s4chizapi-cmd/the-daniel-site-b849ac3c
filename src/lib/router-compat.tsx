import { Link as RouterLink, useLocation as useRouterLocation, useNavigate as useRouterNavigate } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  children?: ReactNode;
};

export function Link({ to, children, ...props }: LinkProps) {
  if (to.includes("#")) {
    return (
      <a href={to} {...props}>
        {children}
      </a>
    );
  }

  return (
    <RouterLink to={to as never} {...props}>
      {children}
    </RouterLink>
  );
}

export function useNavigate() {
  const navigate = useRouterNavigate();
  return (to: string) => navigate({ to: to as never });
}

export function useLocation() {
  return useRouterLocation();
}
"use client";

import { track, AnalyticsEvent } from "@/utils/analytics";
import Link from "next/link";
import { ComponentProps } from "react";

type Props<E extends AnalyticsEvent> = ComponentProps<typeof Link> & {
  event: E["name"];
  eventProps: E["props"];
};

export default function TrackedLink<E extends AnalyticsEvent>({
  event,
  eventProps,
  onClick,
  ...props
}: Props<E>) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track<E>(event, eventProps);
        onClick?.(e);
      }}
    />
  );
}

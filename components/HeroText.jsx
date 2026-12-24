"use client";

import AlienSign from "./AlienSign";
import Stripes from "./Stripes";
import { useTranslation } from "../hooks/useTranslation";

export default function HeroText() {
  const { t } = useTranslation();

  return (
    <section className="sg-hero sg-wrap">
      <h1 className="sg-hero-name"><AlienSign /></h1>
      <p className="sg-hero-line">{t('tagline')}</p>
      <Stripes />
    </section>
  );
}

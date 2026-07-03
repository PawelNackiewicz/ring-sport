import { ArrowRight, Clock, ArrowUpRight } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { guideArticles, guideCategories } from "@/lib/site-data";

export function GuideSection() {
  return (
    <section id="poradnik" className="scroll-mt-20 py-16 sm:py-20">
      <Container className="flex flex-col gap-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            kicker="Poradnik"
            title="Poradnik dla zawodników, trenerów i osób wyposażających sale"
          />
          <Button asChild variant="outline" size="lg" className="shrink-0">
            <Link href="#poradnik">
              Przejdź do poradnika
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* category pills */}
        <ul className="flex flex-wrap gap-2">
          {guideCategories.map((category) => (
            <li key={category}>
              <span className="inline-flex rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
                {category}
              </span>
            </li>
          ))}
        </ul>

        <div className="grid gap-5 md:grid-cols-3">
          {guideArticles.map((article) => (
            <Link
              key={article.title}
              href="#poradnik"
              className="group focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-[3px]"
            >
              <Card className="h-full gap-0 overflow-hidden py-0 transition-colors group-hover:border-primary/50">
                <ImagePlaceholder
                  label="Zdjęcie artykułu"
                  className="aspect-[16/10] w-full rounded-none border-0 border-b border-border"
                />
                <CardContent className="flex flex-1 flex-col gap-3 py-5">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{article.category}</Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3.5" />
                      {article.readingTime}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold uppercase leading-snug tracking-tight">
                    {article.title}
                  </h3>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-primary">
                    Czytaj
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

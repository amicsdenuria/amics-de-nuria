import Link from 'next/link';
import { ArrowRightIcon, BookOpenIcon, FileTextIcon, FilmIcon, MusicIcon, NewspaperIcon } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { publicationTypes, type DomainPublication } from '@/domain/publication/publication.types';
import { getImageProps } from '@/sanity/lib/image';

const categoryIcons = {
  magazine: NewspaperIcon,
  bulletin: FileTextIcon,
  book: BookOpenIcon,
  video: FilmIcon,
  music: MusicIcon,
};

export function PublicationCard({
  publication,
  imageSizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  titleAs: Title = 'h3',
}: {
  publication: DomainPublication;
  imageSizes?: string;
  titleAs?: 'h2' | 'h3';
}) {
  const { mainImage, type, title, intro, slug, year } = publication;
  const titleId = `publication-${slug}`;
  const Icon = categoryIcons[type];
  const image = getImageProps(mainImage, {
    fill: true,
    sizes: imageSizes,
    targetWidth: 768,
    targetHeight: 432,
  });

  return (
    <Link
      href={`/publicacions/${encodeURIComponent(slug)}`}
      prefetch={false}
      aria-labelledby={titleId}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
    >
      <Card className="h-full gap-4 overflow-hidden border-border/70 pt-0 shadow-none transition-colors group-hover:border-primary/45">
        <div className="relative grid aspect-video place-items-center border-b bg-linear-to-br from-secondary/55 to-muted/45">
          {image ? (
            <OptimizedImage {...image} className="object-cover" />
          ) : (
            <Icon aria-hidden="true" strokeWidth={1} className="size-12 text-primary/65" />
          )}
        </div>
        <CardHeader className="px-5">
          <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{publicationTypes[type].label}</span>
            {year !== undefined && <span>{year}</span>}
          </p>
          <Title id={titleId} className="text-pretty font-serif text-2xl leading-tight text-foreground">
            {title}
          </Title>
        </CardHeader>
        {intro && (
          <CardContent className="px-5 text-sm text-muted-foreground"><p>{intro}</p></CardContent>
        )}
        <CardFooter className="mt-auto gap-2 border-t px-5 pt-4 text-sm font-medium text-foreground">
          <span>Veure la fitxa</span>
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </CardFooter>
      </Card>
    </Link>
  );
}

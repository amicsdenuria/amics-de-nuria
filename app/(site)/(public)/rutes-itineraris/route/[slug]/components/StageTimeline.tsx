'use client';

import {
  ArrowDownToLineIcon,
  ArrowUpToLineIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  MilestoneIcon,
  MountainIcon,
  RulerIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from 'lucide-react';
import { formatDistance, formatDuration } from '@/lib/routesLib';
import { useId, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DomainStage } from '@/domain/stage/stage.types';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface StageTimelineProps {
  stages: DomainStage[];
}

interface StageTimelineItemProps {
  stage: DomainStage;
  index: number;
  isLast: boolean;
}

const heightStats = [
  { field: 'initialHeight', label: 'Altura inicial', Icon: MountainIcon },
  { field: 'finalHeight', label: 'Altura final', Icon: MountainIcon },
  {
    field: 'minHeight',
    label: 'Punt més baix',
    Icon: ArrowDownToLineIcon,
    iconClassName: 'text-blue-600',
  },
  {
    field: 'maxHeight',
    label: 'Punt més alt',
    Icon: ArrowUpToLineIcon,
    iconClassName: 'text-amber-600',
  },
] as const;

const StageTimelineItem = ({
  stage,
  index,
  isLast,
}: StageTimelineItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = useId();

  return (
    <div className="relative">
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute lg:hidden left-[19px] top-10 bottom-0 w-0.5 bg-border" />
      )}

      {/* Timeline dot */}
      <div className="absolute left-2.5 top-2.5 z-10">
        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
          <span className="text-xs font-bold text-primary-foreground">
            {index + 1}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="ml-12 pb-8">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={detailsId}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full text-left group"
        >
          <div className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-base">
                  {stage.origin} → {stage.destiny}
                </h3>
                {isOpen ? (
                  <ChevronDownIcon className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <RulerIcon className="h-4 w-4" />
                  {formatDistance(stage.technicalDetails.distance)}
                </span>
                <span className="flex items-center gap-1.5">
                  <ClockIcon className="h-4 w-4" />
                  {formatDuration(stage.technicalDetails.duration)}
                </span>
                <span className="flex items-center gap-1.5">
                  <TrendingUpIcon className="h-4 w-4 text-emerald-600" />+
                  {stage.technicalDetails.cumulativeAscent}m
                </span>
                <span className="flex items-center gap-1.5">
                  <TrendingDownIcon className="h-4 w-4 text-rose-600" />-
                  {stage.technicalDetails.cumulativeDescent}m
                </span>
              </div>

              {stage.wayPoints && stage.wayPoints.length && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {stage.wayPoints.map((point) => (
                    <Badge
                      key={point}
                      variant={'secondary'}
                      className="text-xs"
                    >
                      <MilestoneIcon className="h-3 w-3 mr-1" />
                      {point}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </button>

        {/* Expanded content */}
        <div
          id={detailsId}
          inert={!isOpen}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none',
            isOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0',
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mt-3 space-y-4 rounded-lg border bg-muted/30 p-3 sm:p-4">
              <div className="@container grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <h4 className="text-lg font-semibold text-muted-foreground">
                  Etapa {index + 1}
                </h4>
                <Button
                  asChild
                  size="sm"
                  className="h-auto min-h-8 max-w-full justify-self-end py-1.5 text-center text-xs whitespace-normal @3xs:text-sm"
                >
                  <Link
                    href={`/rutes-itineraris/stage/${stage.id}`}
                    target="_blank"
                  >
                    <ExternalLinkIcon
                      aria-hidden="true"
                      className="hidden size-4 @3xs:block"
                    />
                    Veure etapa completa
                  </Link>
                </Button>
              </div>

              <dl className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {heightStats.map((stat) => (
                  <div
                    key={stat.field}
                    className="rounded-md bg-card p-2"
                  >
                    <dt className="mb-1 flex items-center gap-1 text-xs text-muted-foreground wrap-anywhere">
                      <stat.Icon
                        aria-hidden="true"
                        className={cn(
                          'size-3.5 shrink-0',
                          'iconClassName' in stat && stat.iconClassName,
                        )}
                      />
                      {stat.label}
                    </dt>
                    <dd className="text-sm font-semibold">
                      {stage.technicalDetails[stat.field]}m
                    </dd>
                  </div>
                ))}
              </dl>

              <div>
                <h5 className="flex items-center gap-2 text-sm font-medium">
                  <MapPinIcon
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  Punts del recorregut
                </h5>

                {stage.trailLocations.length > 0 && (
                  <ol className="mt-3 grid grid-cols-1 list-disc gap-x-8 gap-y-1 pl-5 text-sm text-muted-foreground md:grid-cols-3">
                    {stage.trailLocations.map((location, index) => (
                      <li
                        key={index}
                        className="list-['→_'] first:list-disc last:list-disc"
                      >
                        <span
                          className="block truncate"
                          title={location}
                        >
                          {location}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StageTimeline = ({ stages }: StageTimelineProps) => {
  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-2">
      {stages.map((s, i) => (
        <StageTimelineItem
          key={s.id}
          stage={s}
          index={i}
          isLast={i === stages.length - 1}
        />
      ))}
    </div>
  );
};

export default StageTimeline;

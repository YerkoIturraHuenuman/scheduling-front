'use client';

import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { useDashboardPage } from '../_hooks/use-dashboard-page';
import { PeriodFilters } from './period-filters';
import { LostDetailView } from './lost-detail-view';
import { OffersChart, OffersChartSkeleton } from './offers-chart';
import { LostHours, LostHoursSkeleton } from './lost-hours';
import { OffersTable } from './offers-table';
import { SummaryCards, SummaryCardsSkeleton } from './summary-cards';

export function DashboardView() {
  const p = useDashboardPage();

  if (!p.isManager) {
    return (
      <Card>
        <EmptyState icon={Lock} title="Este panel es para la jefatura del centro" description="Cambia de usuario desde el menú de arriba si necesitas verlo." />
      </Card>
    );
  }

  return (
    <>
      <PageHeader title="Panel de recuperación" description="Cuántas horas se liberan, cuántas se recuperan con la lista de espera y qué respondió cada persona." />
      <PeriodFilters
        from={p.period.from}
        to={p.period.to}
        error={p.periodError}
        onDesde={p.changeFrom}
        onHasta={p.changeTo}
        onToday={p.todayOnly}
        onThreeDays={p.threeDays}
      />

      {p.periodError ? null : p.detail ? (
        <LostDetailView key={`${p.detail.reason}-${p.period.from}-${p.period.to}`} reason={p.detail.reason} label={p.detail.label} period={p.period} onBack={p.closeDetail} />
      ) : p.summary.error ? (
        <Card>
          <ErrorState message="No pudimos cargar el resumen del período." onRetry={p.summary.retry} />
        </Card>
      ) : p.summary.loading || !p.summary.data ? (
        <div className="flex flex-col gap-6" aria-busy="true">
          <span className="sr-only">Cargando resumen del período…</span>
          <SummaryCardsSkeleton />
          <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]">
            <OffersChartSkeleton />
            <LostHoursSkeleton />
          </div>
        </div>
      ) : (
        <div className="anim-fade flex flex-col gap-6">
          <SummaryCards summary={p.summary.data} />
          <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]">
            <OffersChart offers={p.summary.data.offers} />
            <LostHours summary={p.summary.data} onOpenDetail={p.openDetail} />
          </div>
        </div>
      )}

      {!p.periodError && !p.detail && (
        <div className="mt-6">
          <OffersTable
            data={p.offers.data}
            loading={p.offers.loading}
            error={p.offers.error}
            response={p.offers.response}
            search={p.offers.search}
            searching={p.offers.searching}
            onSearch={p.offers.changeSearch}
            page={p.offers.page}
            pages={p.offers.pages}
            onRetry={p.offers.retry}
            onResponse={p.offers.changeResponse}
            onPrevious={p.offers.previous}
            onNext={p.offers.next}
          />
        </div>
      )}
    </>
  );
}

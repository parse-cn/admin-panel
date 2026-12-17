import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRightIcon, CheckIcon, CopyIcon, MinusIcon } from 'lucide-react';
import { Amount, Avatar, AvatarImage, Badge, Money, RemixIcon, formatAmount } from '@admin-panel/ui';
import { useCrudI18n } from '../../i18n/crud-i18n';
import { JsonField } from './fields/json-field';
import type { AdminPanelPageProps } from '../../../types';
import type { CrudColumn, CrudRecord } from './types';

type CrudCellProps = {
  inGrid?: boolean;
  collapseJson?: boolean;
  column: CrudColumn;
  href?: string;
  onShow?: () => void;
  record?: CrudRecord;
  value: unknown;
};

const badgeVariants = {
  default: 'primary-light',
  primary: 'primary-light',
  secondary: 'secondary',
  info: 'info-light',
  success: 'success-light',
  warning: 'warning-light',
  destructive: 'destructive-light',
  focus: 'focus-light',
  invert: 'invert-light',
} as const;

const detailLinkClassName =
  'group/detail-link inline-flex w-fit max-w-full cursor-pointer items-center gap-1 font-medium text-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none';

const detailLinkTextClassName =
  'relative truncate after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-foreground after:opacity-0 after:transition-[transform,opacity] after:duration-280 after:ease-out group-hover/detail-link:after:scale-x-100 group-hover/detail-link:after:opacity-100 group-focus-visible/detail-link:after:scale-x-100 group-focus-visible/detail-link:after:opacity-100 motion-reduce:after:transition-none';

function StackedDateTime({ date, timeZone }: { date: Date; timeZone: string }) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  const dayText = `${year}-${month}-${day}`;
  const timeText = `${hour}:${minute}:${second}`;

  return (
    <time
      dateTime={date.toISOString()}
      title={`${dayText} ${timeText} · ${timeZone}`}
      className="block whitespace-nowrap tabular-nums"
    >
      <span className="block">{dayText}</span>
      <span className="block text-xs text-muted-foreground">{timeText}</span>
    </time>
  );
}

export function CrudCell({
  inGrid,
  collapseJson,
  column,
  href,
  onShow,
  record,
  value,
}: CrudCellProps) {
  const { booleanOptions, translateOptionLabel } = useCrudI18n();
  const { currencies, i18n, panel } = usePage<AdminPanelPageProps>().props;
  const [copied, setCopied] = useState(false);

  if (value === null || value === undefined || value === '') {
    return <span className="text-muted-foreground">—</span>;
  }

  if (column.copyable) {
    const text = String(value);
    const displayText =
      column.truncateMiddle && text.length > 14
        ? `${text.slice(0, 7)}…${text.slice(-7)}`
        : text;

    return (
      <button
        type="button"
        className="inline-flex max-w-full items-center gap-1.5 text-left font-mono text-xs text-muted-foreground hover:text-foreground"
        title={text}
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1200);
          });
        }}
      >
        <span className={column.truncate ? 'max-w-44 truncate' : ''}>
          {displayText}
        </span>
        {copied ? (
          <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-3.5 shrink-0" />
        )}
      </button>
    );
  }

  if (column.type === 'boolean') {
    const isTrue = value === true || value === 1 || value === '1';
    const option = booleanOptions[isTrue ? 1 : 0];

    return (
      <span
        className={
          isTrue
            ? 'inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400'
            : 'inline-flex items-center gap-1.5 text-muted-foreground'
        }
      >
        {isTrue ? (
          <CheckIcon aria-hidden="true" className="size-4" />
        ) : (
          <MinusIcon aria-hidden="true" className="size-4" />
        )}
        <span>{option.label}</span>
      </span>
    );
  }

  if (column.type === 'badge') {
    const option =
      column.options?.[String(value)] ??
      (typeof value === 'boolean'
        ? column.options?.[value ? '1' : '0']
        : undefined);
    const variant = option?.variant ?? 'default';

    return (
      <Badge
        className={option?.className}
        variant={badgeVariants[variant]}
      >
        {option?.dot && (
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full bg-current ${option.pulse ? 'animate-pulse' : ''}`}
          />
        )}
        {option?.icon && (
          <RemixIcon aria-hidden="true" name={option.icon} className="text-xs" />
        )}
        {option ? translateOptionLabel(option.label) : String(value)}
      </Badge>
    );
  }

  if (column.type === 'identity' && record) {
    const title = String(value);
    const subtitle = column.subtitle ? record.values[column.subtitle] : null;
    const avatar = column.avatar ? record.values[column.avatar] : null;
    const hasAvatar = avatar !== null && avatar !== undefined && avatar !== '';
    const hasIcon = !hasAvatar && Boolean(column.icon);
    const identityTitleClassName = column.truncate
      ? `${detailLinkTextClassName} max-w-64`
      : detailLinkTextClassName;
    const identityValueClassName = column.truncate
      ? 'block max-w-64 truncate font-medium text-foreground'
      : 'truncate font-medium text-foreground';
    const identitySubtitleClassName = column.truncate
      ? 'block max-w-64 truncate text-sm font-normal text-muted-foreground'
      : 'truncate text-sm font-normal text-muted-foreground';

    return (
      <div className="flex min-w-0 items-center gap-3 py-1">
        {hasAvatar && (
          <Avatar className="size-9">
            <AvatarImage src={String(avatar)} alt="" />
          </Avatar>
        )}
        {hasIcon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <RemixIcon aria-hidden="true" name={column.icon!} className="size-4" />
          </span>
        )}
        <div className="min-w-0">
          {href ? (
            <Link href={href} className={detailLinkClassName}>
              <span className={identityTitleClassName}>{title}</span>
              <ArrowRightIcon
                aria-hidden="true"
                className="size-3 shrink-0 -translate-x-1 scale-75 self-center opacity-0 transition-[transform,opacity] duration-180 ease-out group-hover/detail-link:translate-x-0 group-hover/detail-link:scale-100 group-hover/detail-link:opacity-100 group-focus-visible/detail-link:translate-x-0 group-focus-visible/detail-link:scale-100 group-focus-visible/detail-link:opacity-100 motion-reduce:transition-none"
              />
            </Link>
          ) : onShow ? (
            <button
              type="button"
              className={`appearance-none border-0 bg-transparent p-0 text-left ${detailLinkClassName}`}
              onClick={onShow}
            >
              <span className={identityTitleClassName}>{title}</span>
              <ArrowRightIcon
                aria-hidden="true"
                className="size-3 shrink-0 -translate-x-1 scale-75 self-center opacity-0 transition-[transform,opacity] duration-180 ease-out group-hover/detail-link:translate-x-0 group-hover/detail-link:scale-100 group-hover/detail-link:opacity-100 group-focus-visible/detail-link:translate-x-0 group-focus-visible/detail-link:scale-100 group-focus-visible/detail-link:opacity-100 motion-reduce:transition-none"
              />
            </button>
          ) : (
            <div
              className={identityValueClassName}
              title={column.truncate ? title : undefined}
            >
              {title}
            </div>
          )}
          {subtitle !== null && subtitle !== undefined && subtitle !== '' && (
            <div
              className={identitySubtitleClassName}
              title={column.truncate ? String(subtitle) : undefined}
            >
              {String(subtitle)}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (column.type === 'datetime') {
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return <span>{String(value)}</span>;
    if (inGrid && column.dateTimeLayout === 'stacked') {
      return <StackedDateTime date={date} timeZone={panel.timezone} />;
    }

    const locale = i18n.locale.replace('_', '-');
    const formatter = new Intl.DateTimeFormat(
      locale,
      locale.startsWith('zh-')
        ? {
            dateStyle: 'long',
            timeStyle: 'medium',
            timeZone: panel.timezone,
          }
        : {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            timeZone: panel.timezone,
          },
    );

    return <span>{formatter.format(date)}</span>;
  }

  if (column.type === 'decimal' || column.type === 'signed-decimal') {
    const signed = column.type === 'signed-decimal';
    const stringValue = typeof value === 'string' ? value : null;
    const amount = formatAmount(stringValue);

    if (!amount) {
      return <span>{String(value)}</span>;
    }

    const referenceValue = column.signedColorReference
      ? record?.values[column.signedColorReference]
      : undefined;
    const referenceAmount = formatAmount(
      typeof referenceValue === 'string' ? referenceValue : null,
    );
    const isInternalMovement = signed && referenceAmount?.sign === 0;

    return (
      <Amount
        value={stringValue}
        signed={signed}
        internalMovement={isInternalMovement}
        tone={signed ? 'auto' : 'none'}
        className={signed ? undefined : 'text-foreground'}
      />
    );
  }

  if (column.type === 'money' || column.type === 'signed-money') {
    const currencyValue = column.currencyField
      ? record?.values[column.currencyField]
      : undefined;
    const currencyCode = typeof currencyValue === 'string' ? currencyValue : null;
    const currency = currencyCode
      ? currencies?.[currencyCode]
      : undefined;

    if (!currency || currencyCode === null) {
      return <span>{String(value)}</span>;
    }

    const signed = column.type === 'signed-money';
    const stringValue = typeof value === 'string' ? value : null;
    const amount = formatAmount(stringValue);
    const referenceValue = column.signedColorReference
      ? record?.values[column.signedColorReference]
      : undefined;
    const referenceAmount = formatAmount(
      typeof referenceValue === 'string' ? referenceValue : null,
    );

    return (
      <Money
        value={stringValue}
        currency={{ code: currencyCode, ...currency }}
        signed={signed}
        internalMovement={signed && referenceAmount?.sign === 0}
        showCode={column.showCurrencyCode}
        tone={signed ? 'auto' : 'none'}
        className={
          signed
            ? undefined
            : amount?.sign === 0
              ? 'text-muted-foreground'
              : 'text-foreground'
        }
      />
    );
  }

  if (column.type === 'json') {
    return (
      <div className={collapseJson ? 'min-w-90' : undefined}>
        <JsonField
          collapsed={collapseJson}
          field={column}
          value={value}
          readOnly
        />
      </div>
    );
  }

  const text = String(value);
  const displayText =
    column.truncateMiddle && text.length > 14
      ? `${text.slice(0, 7)}…${text.slice(-7)}`
      : text;

  return (
    <span
      className={column.truncate ? 'block max-w-64 truncate' : undefined}
      title={column.truncate ? text : undefined}
    >
      {displayText}
    </span>
  );
}

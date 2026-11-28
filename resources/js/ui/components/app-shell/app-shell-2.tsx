import type { CSSProperties } from 'react';
import { cn } from '../../lib/utils';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from '../ui/sidebar';
import { Separator } from '../ui/separator';
import { TooltipProvider } from '../ui/tooltip';
import { AppShellBrand } from './app-shell-brand';
import { AppShellHeader } from './app-shell-header';
import {
  AppShellNavSearch,
  AppShellNavMain,
  NavigationSearchProvider,
} from './nav-main';
import { AppShellNavWorkspace } from './nav-workspace';
import type { AppShellProps } from './types';

export function AppShellV2({
  accountMenu,
  brand,
  breadcrumb,
  children,
  contentClassName,
  fallbackUserName,
  headerActions,
  language,
  navigation,
  parent,
  sidebarDefaultOpen = true,
  themeStorageKey,
  title,
  user,
}: AppShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider
        defaultOpen={sidebarDefaultOpen}
        style={{ '--sidebar-width': '260px' } as CSSProperties}
        className={cn(
          '[--sidebar-border:transparent]',
          '[&_[data-slot=sidebar-inner]]:border [&_[data-slot=sidebar-inner]]:border-border/80',
          '[&_[data-slot=sidebar-inner]]:shadow-xs [&_[data-slot=sidebar-inner]]:shadow-black/5',
          'h-dvh min-h-svh overflow-hidden',
        )}
      >
        <AppShellV2Sidebar
          accountMenu={accountMenu}
          brand={brand}
          fallbackUserName={fallbackUserName}
          language={language}
          navigation={navigation}
          themeStorageKey={themeStorageKey}
          user={user}
        />
        <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
          <AppShellHeader
            brand={brand}
            breadcrumb={breadcrumb}
            className="md:pt-2 md:[&>div]:pl-2"
            headerActions={headerActions}
            navigation={navigation}
            parent={parent}
            title={title}
          />
          <div
            className={cn(
              'flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-2 md:pl-2',
              contentClassName,
            )}
          >
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

function AppShellV2Sidebar({
  accountMenu,
  brand,
  fallbackUserName,
  language,
  navigation,
  themeStorageKey,
  user,
}: Pick<
  AppShellProps,
  | 'accountMenu'
  | 'brand'
  | 'fallbackUserName'
  | 'language'
  | 'navigation'
  | 'themeStorageKey'
  | 'user'
>) {
  return (
    <NavigationSearchProvider>
      <Sidebar collapsible="icon" variant="floating">
        <SidebarHeader className="flex-row items-center justify-between in-data-[state=collapsed]:flex-col in-data-[state=collapsed]:items-start">
          <AppShellBrand
            brand={brand}
            className="min-h-10 px-0.5"
            fallbackClassName="rounded-md"
            nameClassName="font-medium in-data-[state=collapsed]:hidden"
          />
          <SidebarTrigger className="shrink-0 opacity-60 hover:opacity-100 [&_svg]:transition-transform [&_svg]:duration-200 in-data-[state=collapsed]:[&_svg]:rotate-180" />
        </SidebarHeader>
        <SidebarContent
          className={cn(
            '[&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])]:border [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])]:border-transparent',
            '[&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])]:text-accent-foreground/80 [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button]):not([data-active]):hover]:bg-transparent! [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button]):not([data-active]):hover]:text-foreground!',
            '[&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])[data-active]]:border-border/60! [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])[data-active]]:bg-background! [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])[data-active]]:text-foreground!',
            '[&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])[data-active]]:shadow-xs! [&_:is([data-slot=sidebar-menu-button],[data-slot=sidebar-menu-sub-button])[data-active]]:shadow-black/5!',
            '[&_[data-slot=sidebar-menu-button]>:is(svg,i)]:opacity-60 [&_[data-slot=sidebar-menu-button]:hover>:is(svg,i)]:opacity-100',
            '[&_[data-slot=sidebar-menu-button][data-active]>:is(svg,i):first-child]:text-primary [&_[data-slot=sidebar-menu-button][data-active]>:is(svg,i):first-child]:opacity-100',
          )}
        >
          <AppShellNavSearch className="pb-2" navigation={navigation} />
          <AppShellNavMain mode="collapsible" navigation={navigation} />
        </SidebarContent>
        <SidebarFooter>
          <div className="px-1">
            <Separator />
          </div>
          <AppShellNavWorkspace
            accountMenu={accountMenu}
            fallbackUserName={fallbackUserName}
            language={language}
            logoutUrl={navigation.logout}
            themeStorageKey={themeStorageKey}
            user={user}
          />
        </SidebarFooter>
      </Sidebar>
    </NavigationSearchProvider>
  );
}

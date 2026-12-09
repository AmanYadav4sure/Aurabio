import Link from "next/link";
import { ArrowUpRight, Bell, CaretDown as ChevronDown, Copy, Tray as Inbox, Stack as Layers, Pencil, MagnifyingGlass as Search, ShareNetwork as Share2, Sparkle as Sparkles, User, X } from "@phosphor-icons/react/ssr";

import { DesignBlock, DesignSection } from "@/components/design/design-section";
import { ToastDemo } from "@/components/design/toast-demo";
import { EmptyState } from "@/components/shared/empty-state";
import {
  LinkListSkeleton,
  ProfileCardSkeleton,
} from "@/components/shared/skeletons";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const variants = [
  { label: "Gradient", variant: "gradient" as const },
  { label: "Default", variant: "default" as const },
  { label: "Secondary", variant: "secondary" as const },
  { label: "Outline", variant: "outline" as const },
  { label: "Glass", variant: "glass" as const },
  { label: "Ghost", variant: "ghost" as const },
  { label: "Destructive", variant: "destructive" as const },
];

const cardCopy = {
  default: {
    title: "Default surface",
    description: "The workhorse card for structured content and lists.",
  },
  glass: {
    title: "Glass",
    description:
      "Selective translucency for overlays and moments over atmosphere.",
  },
  interactive: {
    title: "Interactive",
    description: "Lifts and warms on hover. Use for cards that navigate.",
  },
  elevated: {
    title: "Elevated",
    description: "Higher contrast for dense dashboards and nested panels.",
  },
} as const;

export function ComponentShowcase() {
  return (
    <>
      <DesignSection
        id="buttons"
        eyebrow="Components"
        title="Buttons"
        description="One primary action per view. The gradient variant carries the brand; every other variant is deliberately quieter."
      >
        <DesignBlock title="Variants" hint="buttonVariants">
          <div className="flex flex-wrap items-center gap-3">
            {variants.map((item) => (
              <Button key={item.variant} variant={item.variant}>
                {item.label}
              </Button>
            ))}
            <Link
              href="/design"
              className={cn(buttonVariants({ variant: "link" }))}
            >
              Link button
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </DesignBlock>

        <DesignBlock title="Sizes" hint="sm · default · lg · xl">
          <div className="flex flex-wrap items-end gap-3">
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">Extra large</Button>
          </div>
        </DesignBlock>

        <DesignBlock title="Icons, states and touch targets" hint="44px minimum">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="gradient">
              <Sparkles aria-hidden="true" />
              With icon
            </Button>
            <Button variant="outline" disabled>
              Disabled
            </Button>
            <Button size="icon" variant="outline" aria-label="Share profile">
              <Share2 aria-hidden="true" />
            </Button>
            <Button size="icon" variant="glass" aria-label="Copy link">
              <Copy aria-hidden="true" />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Notifications">
              <Bell aria-hidden="true" />
            </Button>
          </div>
        </DesignBlock>
      </DesignSection>

      <DesignSection
        id="inputs"
        eyebrow="Components"
        title="Inputs"
        description="Field composition keeps labels, hints and errors connected. Inputs hold at least 44px on touch and show a clear focus ring."
      >
        <div className="grid gap-8 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="display-name">Display name</FieldLabel>
            <Input id="display-name" placeholder="Nyx Vale" />
            <FieldDescription>
              Shown at the top of your profile.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="handle">Handle</FieldLabel>
            <Input
              id="handle"
              aria-invalid="true"
              defaultValue="nyx vale"
              className="border-danger/60"
            />
            <FieldError>
              Handles can only contain letters, numbers and dashes.
            </FieldError>
          </Field>

          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="search">Search</FieldLabel>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input id="search" placeholder="Search components" className="pl-10" />
            </div>
            <FieldDescription>
              Uses the same input token set with a leading icon.
            </FieldDescription>
          </Field>

          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="bio">Bio</FieldLabel>
            <Textarea
              id="bio"
              placeholder="Sound designer & digital gardener."
            />
            <FieldDescription>
              Long-form input shares focus, invalid and disabled states.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="disabled">Disabled</FieldLabel>
            <Input id="disabled" placeholder="Unavailable" disabled />
          </Field>

          <Field>
            <FieldLabel htmlFor="domain">Custom domain</FieldLabel>
            <Input id="domain" placeholder="yourname.com" />
            <FieldDescription>SSL is provisioned automatically.</FieldDescription>
          </Field>
        </div>
      </DesignSection>

      <DesignSection
        id="cards"
        eyebrow="Components"
        title="Cards"
        description="Four surface treatments share one layout contract. Interactive cards lift; glass cards stay reserved for atmospheric areas."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{cardCopy.default.title}</CardTitle>
              <CardDescription>{cardCopy.default.description}</CardDescription>
            </CardHeader>
            <CardContent className="text-body-sm text-muted-foreground">
              Use the default card for settings groups, link lists and profile
              metadata.
            </CardContent>
            <CardFooter className="justify-between">
              <span className="font-mono text-[11px] text-muted-foreground">
                ring-border
              </span>
              <Button size="sm" variant="outline">
                Manage
              </Button>
            </CardFooter>
          </Card>

          <div className="rounded-2xl bg-aurora p-3">
            <Card variant="elevated" className="h-full">
              <CardHeader>
                <CardTitle>{cardCopy.glass.title}</CardTitle>
                <CardDescription>{cardCopy.glass.description}</CardDescription>
              </CardHeader>
              <CardContent className="text-body-sm text-muted-foreground">
                Backdrop blur, a hairline border and an inset highlight are
                bundled in the <span className="font-mono">glass</span> utility.
              </CardContent>
              <CardFooter>
                <span className="font-mono text-[11px] text-muted-foreground">
                  glass
                </span>
              </CardFooter>
            </Card>
          </div>

          <Card variant="interactive">
            <CardHeader>
              <CardTitle>{cardCopy.interactive.title}</CardTitle>
              <CardDescription>
                {cardCopy.interactive.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between text-body-sm text-muted-foreground">
              <span>Hover to feel the lift.</span>
              <ArrowUpRight aria-hidden="true" className="size-4 text-brand-bright" />
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>{cardCopy.elevated.title}</CardTitle>
              <CardDescription>
                {cardCopy.elevated.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-body-sm text-muted-foreground">
              A darker ring and the lift shadow separate stacked panels without
              adding another color.
            </CardContent>
          </Card>
        </div>
      </DesignSection>

      <DesignSection
        id="overlays"
        eyebrow="Components"
        title="Dialogs, menus & tooltips"
        description="Overlays share the same glass surface, border and motion language. All are keyboard accessible and restore focus on close."
      >
        <DesignBlock title="Dialog" hint="DialogContent">
          <Dialog>
            <DialogTrigger render={<Button variant="gradient" />}>
              Publish profile
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Publish your profile?</DialogTitle>
                <DialogDescription>
                  Your page becomes publicly visible at{" "}
                  <span className="font-mono text-foreground">
                    {siteConfig.profileDomain}/{siteConfig.demoHandle}
                  </span>
                  . You can unpublish at any time.
                </DialogDescription>
              </DialogHeader>
              <Field>
                <FieldLabel htmlFor="dialog-handle">Profile handle</FieldLabel>
                <Input
                  id="dialog-handle"
                  defaultValue={siteConfig.demoHandle}
                />
                <FieldDescription>
                  Links keep working when you update your page.
                </FieldDescription>
              </Field>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>
                  Cancel
                </DialogClose>
                <DialogClose render={<Button variant="gradient" />}>
                  Publish profile
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </DesignBlock>

        <DesignBlock title="Dropdown menu" hint="DropdownMenuContent">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Account menu
              <ChevronDown aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuLabel>Nyx Vale</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User aria-hidden="true" />
                View profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy aria-hidden="true" />
                Copy link
                <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Pencil aria-hidden="true" />
                Edit profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <X aria-hidden="true" />
                Unpublish profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DesignBlock>

        <DesignBlock title="Tooltips" hint="TooltipContent">
          <div className="flex flex-wrap gap-3">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Copy profile link"
                  />
                }
              >
                <Copy aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Copy profile link</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label="Share profile"
                  />
                }
              >
                <Share2 aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent side="right">
                Share with your audience
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={<Button variant="ghost" aria-label="Notification settings" />}
              >
                <Bell aria-hidden="true" />
                Notifications
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Manage email notifications
              </TooltipContent>
            </Tooltip>
          </div>
        </DesignBlock>
      </DesignSection>

      <DesignSection
        id="navigation"
        eyebrow="Components"
        title="Navigation"
        description="The header and mobile sheet are live at the top of this page. Inside content, tabs and breadcrumbs keep orientation without adding chrome."
      >
        <DesignBlock title="Tabs" hint="TabsList · TabsTrigger">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="links">Links</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <div className="rounded-2xl border border-border-subtle bg-card p-5">
                <p className="text-heading-4">Profile overview</p>
                <p className="mt-2 text-body-sm text-muted-foreground">
                  The default tab surface pairs with the glass header and the
                  mobile sheet for a single navigation language.
                </p>
              </div>
            </TabsContent>
            <TabsContent value="links">
              <div className="rounded-2xl border border-border-subtle bg-card p-5">
                <p className="text-heading-4">Link collection</p>
                <p className="mt-2 text-body-sm text-muted-foreground">
                  Tabs are keyboard navigable and announce the active panel.
                </p>
              </div>
            </TabsContent>
            <TabsContent value="analytics">
              <div className="rounded-2xl border border-border-subtle bg-card p-5">
                <p className="text-heading-4">Audience signals</p>
                <p className="mt-2 text-body-sm text-muted-foreground">
                  Charts inherit the chart token set, never hardcoded hues.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </DesignBlock>

        <DesignBlock title="Breadcrumb" hint="aria-label=breadcrumb">
          <div className="glass rounded-xl px-4 py-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/design">Design system</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Navigation</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </DesignBlock>
      </DesignSection>

      <DesignSection
        id="feedback"
        eyebrow="Components"
        title="Loading, empty & toast"
        description="Feedback states use the same surfaces and motion tokens. Skeletons mirror the layout they replace; toasts stay glass and non-blocking."
      >
        <DesignBlock title="Skeletons" hint="aria-hidden shimmer">
          <div className="grid gap-4 sm:grid-cols-2">
            <ProfileCardSkeleton />
            <div className="space-y-4">
              <LinkListSkeleton rows={3} />
              <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-card p-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </DesignBlock>

        <DesignBlock title="Empty state" hint="EmptyState">
          <EmptyState
            icon={<Inbox aria-hidden="true" />}
            title="No links yet"
            description="Add your first link and it will appear here. Drag to reorder once you have a few."
            action={<Button variant="gradient">Add your first link</Button>}
          />
        </DesignBlock>

        <DesignBlock title="Toast notifications" hint="sonner">
          <div className="rounded-2xl border border-border-subtle bg-card p-5">
            <ToastDemo />
            <p className="mt-4 flex items-center gap-2 text-body-sm text-muted-foreground">
              <Layers aria-hidden="true" className="size-4 text-brand-bright" />
              Toasts render bottom-right, above the sheet layer, with a glass
              surface and status icon.
            </p>
          </div>
        </DesignBlock>
      </DesignSection>
    </>
  );
}

import { useState } from "react"
import { MonitorSmartphoneIcon, ShareIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useI18n } from "@/i18n"
import { promptInstall, useInstallMethod } from "@/lib/install"
import { cn } from "@/lib/utils"

/**
 * Offers to install BikininCV as an app. Renders nothing inside the installed
 * app, or in browsers that can't install it. Where the browser has no install
 * dialog of its own (iPhone, iPad, Safari on Mac), it shows the steps.
 */
export function InstallAppButton({ className }: { className?: string }) {
  const { t } = useI18n()
  const method = useInstallMethod()
  const [open, setOpen] = useState(false)
  if (!method) return null

  async function install() {
    if (method !== "prompt") return setOpen(true)
    if ((await promptInstall()) === "accepted") toast.success(t.install.done)
  }

  const steps = method === "ios" ? t.install.iosSteps : t.install.macSteps
  return (
    <>
      <Button
        variant="link"
        onClick={() => void install()}
        className={cn(
          "h-auto p-0 text-sm text-foreground underline decoration-foreground/30 hover:decoration-foreground has-data-[icon=inline-start]:pl-0",
          className
        )}
      >
        <MonitorSmartphoneIcon data-icon="inline-start" />
        {t.install.button}
      </Button>
      {method !== "prompt" ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t.install.title}</DialogTitle>
              <DialogDescription>{t.install.body}</DialogDescription>
            </DialogHeader>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm marker:text-muted-foreground">
              {steps.map((step) => {
                const [before, after] = step.split("{icon}")
                return (
                  <li key={step}>
                    {before}
                    {after !== undefined ? (
                      <>
                        <ShareIcon
                          aria-hidden
                          className="mx-0.5 inline size-4 -translate-y-px"
                        />
                        {after}
                      </>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  )
}

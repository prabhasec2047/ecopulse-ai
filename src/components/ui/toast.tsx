'use client'

import * as React from 'react'
import * as ToastPrimitives from '@radix-ui/react-toast'
import { X } from 'lucide-react'

const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef(function ToastViewport(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Viewport>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Viewport
      ref={ref}
      className={`fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] ${className ?? ''}`}
      {...rest}
    />
  )
})
ToastViewport.displayName = 'ToastViewport'

const Toast = React.forwardRef(function Toast(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Root>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={`group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-xl border p-4 pr-8 shadow-lg transition-all bg-card text-card-foreground border-border ${className ?? ''}`}
      {...rest}
    />
  )
})
Toast.displayName = 'Toast'

const ToastAction = React.forwardRef(function ToastAction(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Action>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Action
      ref={ref}
      className={`inline-flex h-8 shrink-0 items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors hover:bg-muted focus:outline-none ${className ?? ''}`}
      {...rest}
    />
  )
})
ToastAction.displayName = 'ToastAction'

const ToastClose = React.forwardRef(function ToastClose(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Close>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Close
      ref={ref}
      className={`absolute right-2 top-2 rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100 ${className ?? ''}`}
      toast-close=""
      {...rest}
    >
      <X className="h-4 w-4" />
    </ToastPrimitives.Close>
  )
})
ToastClose.displayName = 'ToastClose'

const ToastTitle = React.forwardRef(function ToastTitle(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Title>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Title
      ref={ref}
      className={`text-sm font-semibold ${className ?? ''}`}
      {...rest}
    />
  )
})
ToastTitle.displayName = 'ToastTitle'

const ToastDescription = React.forwardRef(function ToastDescription(
  props: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description> & { className?: string },
  ref: React.Ref<React.ElementRef<typeof ToastPrimitives.Description>>
) {
  const { className, ...rest } = props
  return (
    <ToastPrimitives.Description
      ref={ref}
      className={`text-sm opacity-90 ${className ?? ''}`}
      {...rest}
    />
  )
})
ToastDescription.displayName = 'ToastDescription'

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>
type ToastActionElement = React.ReactElement<typeof ToastAction>

export {
  type ToastProps,
  type ToastActionElement,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
}
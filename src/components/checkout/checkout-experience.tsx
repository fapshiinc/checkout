"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { CheckoutBackLink } from "@/components/checkout/checkout-back-link";
import { CheckoutBrandHeader } from "@/components/checkout/checkout-brand-header";
import { CheckoutFooter } from "@/components/checkout/checkout-footer";
import { CheckoutInlineAlert } from "@/components/checkout/checkout-inline-alert";
import { CheckoutLocaleToggle } from "@/components/checkout/checkout-locale-toggle";
import { CheckoutPayButton } from "@/components/checkout/checkout-pay-button";
import { CheckoutResultPage } from "@/components/checkout/checkout-result-page";
import { CheckoutSandboxBanner } from "@/components/checkout/checkout-sandbox-banner";
import { CheckoutStatusIcon } from "@/components/checkout/checkout-status-icon";
import { formatCheckoutAmountValue } from "@/components/checkout/checkout-summary";
import { CheckoutThankYou } from "@/components/checkout/checkout-thank-you";
import { PaymentProviderBadge } from "@/components/payment-provider-badge";
import { Spinner } from "@/components/ui/spinner";
import {
  parseWebBackUrl,
  webBackUrlHost,
} from "@/lib/checkout-back-url";
import { checkoutPayButtonStyle } from "@/lib/checkout-button-style";
import { isCheckoutFormReady } from "@/lib/checkout-form-mode";
import {
  formatCheckoutPhoneInput,
  getMobileMoneyProvider,
} from "@/lib/phone";
import { useLocale, useTranslations, type Locale } from "@/lib/translations";
import type { MerchantCheckoutAppearance } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RememberCheckbox, SavedDetailsNote } from "@/components/checkout/checkout-remember";

export type CheckoutPhase =
  | "idle"
  | "initiating"
  | "sms"
  | "prompt"
  | "success"
  | "failed"
  /** Polling ended without an answer: the payment may still have gone through. */
  | "unconfirmed";

function formatAmountPlain(amount: number, locale: Locale): string {
  return `${formatCheckoutAmountValue(amount, locale)} FCFA`;
}

function maskPhone(digits: string): string {
  if (digits.length >= 9) {
    return `+237\u00a0${digits.slice(0, 3)}\u00a0••\u00a0••\u00a0${digits.slice(-2)}`;
  }
  return "+237 …";
}

function ussdCode(provider: "mtn" | "orange" | null): string {
  if (provider === "orange") return "#150*50#";
  if (provider === "mtn") return "*126#";
  return "*126# (MTN) / #150*50# (Orange)";
}

export interface CheckoutExperienceProps {
  appearance: MerchantCheckoutAppearance;
  primaryColor: string;
  environment?: "sandbox" | "live";
  amount: number;
  displayTitle: string;
  message?: string;
  payerEmail?: string;
  payerName?: string;
  /** initiate-pay redirectUrl — “Back to merchant” only when this is a merchant webpage. */
  redirectUrl?: string | null;
  /** Post-payment merchant return (SUCCESSFUL) from API — success CTA + auto-redirect. */
  successRedirectUrl?: string | null;
  createdAt?: string;
  cardAllowed?: boolean;
  phase: CheckoutPhase;
  error?: string | null;
  name: string;
  email: string;
  phone: string;
  smsCode: string;
  redirectCountdown: number;
  pollWalletLabel?: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onSmsCodeChange: (value: string) => void;
  onPay: () => void;
  onCancel: () => void;
  onSmsSubmit: () => void;
  onReset: () => void;
  onCheckAgain?: () => void;
  receiptHref?: string | null;
  onPayWithCard?: () => void;
  cardLoading?: boolean;
  smsSubmitting?: boolean;
  showLocaleToggle?: boolean;
  /** Dashboard embed: same UI, no payment actions. */
  previewMode?: boolean;
  /** iframe embed: avoid min-h-screen clipping. */
  embed?: boolean;
  /** "Remember my details on this device" (live page only; left out in previews). */
  remember?: boolean;
  onRememberChange?: (remember: boolean) => void;
  /** The form was filled in from this device: shows "Not you? Clear". */
  usingSaved?: boolean;
  onClearSaved?: () => void;
}

export function CheckoutExperience({
  appearance,
  primaryColor,
  environment = "live",
  amount,
  displayTitle,
  message,
  payerEmail,
  payerName,
  redirectUrl,
  successRedirectUrl,
  phase,
  error,
  name,
  email,
  phone,
  smsCode,
  redirectCountdown,
  pollWalletLabel,
  onNameChange,
  onEmailChange,
  onPhoneChange,
  onSmsCodeChange,
  onPay,
  onCancel,
  onSmsSubmit,
  onReset,
  onCheckAgain,
  receiptHref,
  onPayWithCard,
  cardLoading,
  smsSubmitting = false,
  showLocaleToggle = true,
  previewMode = false,
  remember = true,
  onRememberChange,
  usingSaved = false,
  onClearSaved,
}: CheckoutExperienceProps) {
  const t = useTranslations("merchantCheckout");
  const { locale: activeLocale } = useLocale();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const isSandbox = environment === "sandbox";
  const payButtonBg = appearance.primaryColor?.trim() ? primaryColor : "#111111";
  const payBtnStyle = checkoutPayButtonStyle(payButtonBg);

  const emailLocked = !!payerEmail?.trim();
  const nameLocked = !!payerName?.trim();
  const effectiveEmail = emailLocked ? payerEmail!.trim() : email.trim();
  const effectiveName = nameLocked ? payerName!.trim() : name.trim();

  const digits = formatCheckoutPhoneInput(phone);
  const provider = getMobileMoneyProvider(digits);
  const phoneComplete = digits.length === 9;
  const unknownNum = phoneComplete && !provider;

  const emailTrimmed = effectiveEmail.trim();
  const emailFormatOk =
    emailTrimmed.length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed);

  const ready = isCheckoutFormReady({
    email: effectiveEmail,
    phoneDigits: digits,
    phoneValid: !!provider,
  });

  const walletName =
    provider === "orange"
      ? t("walletOrange")
      : provider === "mtn"
        ? t("walletMtn")
        : "mobile money";

  const masked = maskPhone(digits);
  const amountValue = formatCheckoutAmountValue(amount, activeLocale);
  const amountLabel = formatAmountPlain(amount, activeLocale);

  const webBack = parseWebBackUrl(redirectUrl);
  const showMerchantBack = !!webBack;

  useEffect(() => {
    // Skip on touch screens: the keyboard would cover the amount.
    if (phase !== "idle" || previewMode) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    (emailInputRef.current?.value === ""
      ? emailInputRef
      : phoneInputRef
    ).current?.focus();
  }, [phase, previewMode]);

  const submitting = phase === "initiating";
  const emailError =
    !emailFormatOk && (showErrors || (emailTouched && !!emailTrimmed));
  const phoneError = unknownNum || (showErrors && !provider);

  const handleSubmit = () => {
    if (previewMode || submitting) return;
    if (ready) {
      onPay();
      return;
    }
    setShowErrors(true);
    (emailFormatOk ? phoneInputRef : emailInputRef).current?.focus();
  };

  if (phase === "success") {
    return (
      <CheckoutResultPage sandbox={isSandbox}>
        <CheckoutThankYou
          amount={amount}
          merchantName={displayTitle}
          email={emailTrimmed}
          receiptHref={receiptHref}
          returnUrl={successRedirectUrl?.trim() || null}
          countdown={redirectCountdown}
          buttonStyle={payBtnStyle}
        />
      </CheckoutResultPage>
    );
  }

  const localeToggle = showLocaleToggle ? <CheckoutLocaleToggle /> : null;

  return (
    <div
      className="checkout-experience flex min-h-[100dvh] flex-col bg-white font-sans text-ink"
      style={{ ["--checkout-primary" as string]: payButtonBg }}
    >
      {isSandbox ? <CheckoutSandboxBanner /> : null}

      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-2">
        <aside className="bg-surface px-5 py-5 sm:px-8 lg:flex lg:justify-end lg:px-16 lg:py-14">
          <div className="mx-auto flex w-full max-w-[400px] flex-col lg:mx-0">
            {showMerchantBack && webBack ? (
              <div className="mb-4">
                <CheckoutBackLink
                  href={webBack.href}
                  label={t("backTo", { host: webBackUrlHost(webBack) })}
                />
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3">
              <CheckoutBrandHeader
                displayTitle={displayTitle}
                logoUrl={appearance.logo}
                primaryColor={payButtonBg}
              />
              <div className="lg:hidden">{localeToggle}</div>
            </div>

            <p className="mt-10 hidden text-[15px] text-ink-soft lg:block">
              {t("paySummary", { name: displayTitle })}
            </p>
            <p className="mt-4 text-4xl font-semibold tracking-tight tabular-nums lg:mt-1 lg:text-[2.75rem]">
              {amountValue}
              <span className="ml-2 text-lg font-medium tracking-normal text-ink-soft">
                FCFA
              </span>
            </p>
            {message?.trim() ? (
              <p className="mt-3 break-words text-sm leading-relaxed text-ink-soft">
                {message.trim()}
              </p>
            ) : null}

            <div className="mt-auto hidden pt-12 lg:block">
              <CheckoutFooter inline />
            </div>
          </div>
        </aside>

        <main className="flex flex-1 flex-col px-5 py-6 sm:px-8 lg:px-16 lg:py-14">
          <div className="mx-auto w-full max-w-[400px] flex-1 lg:mx-0">
            <div className="mb-4 hidden justify-end lg:flex">{localeToggle}</div>

            {(phase === "idle" || submitting) && (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit();
                }}
              >
                <h1 className="text-xl font-semibold tracking-tight">{t("payHeading")}</h1>
                {usingSaved && onClearSaved ? (
                  <div className="mt-1">
                    <SavedDetailsNote onClear={onClearSaved} />
                  </div>
                ) : null}

                <fieldset
                  disabled={submitting}
                  className="mt-6 min-w-0 space-y-5 transition-opacity disabled:opacity-60"
                >
                  {emailLocked ? (
                    <ProvidedRow label={t("emailLabel")} value={effectiveEmail} />
                  ) : (
                    <Field
                      id="checkout-email"
                      label={t("emailLabel")}
                      hint={t("emailHint")}
                      error={emailError ? t("emailInvalid") : undefined}
                    >
                      <input
                        ref={emailInputRef}
                        id="checkout-email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => onEmailChange(e.target.value)}
                        onBlur={() => setEmailTouched(true)}
                        className={cn(
                          "checkout-field",
                          emailError && "checkout-field--error"
                        )}
                        autoComplete="email"
                        aria-required
                        aria-invalid={emailError}
                        aria-describedby="checkout-email-note"
                      />
                    </Field>
                  )}

                  <Field
                    id="checkout-phone"
                    label={t("phoneOnlyLabel")}
                    hint={
                      provider
                        ? t("phoneDetected", { wallet: walletName })
                        : t("phoneHint")
                    }
                    error={
                      !phoneError
                        ? undefined
                        : unknownNum
                          ? t("phoneUnknown")
                          : t("phoneRequired")
                    }
                  >
                    <div
                      className={cn(
                        "checkout-field flex items-center gap-2.5",
                        phoneError && "checkout-field--error"
                      )}
                    >
                      <span className="text-ink-soft">+237</span>
                      <input
                        ref={phoneInputRef}
                        id="checkout-phone"
                        type="tel"
                        inputMode="numeric"
                        placeholder="6XXXXXXXX"
                        value={phone}
                        onChange={(e) =>
                          onPhoneChange(formatCheckoutPhoneInput(e.target.value))
                        }
                        className="h-full min-w-0 flex-1 border-none bg-transparent tabular-nums outline-none placeholder:text-ink-faint"
                        autoComplete="tel"
                        aria-required
                        aria-invalid={phoneError}
                        aria-describedby="checkout-phone-note"
                      />
                      <span className="flex shrink-0 items-center gap-1.5">
                        {(["mtn", "orange"] as const)
                          .filter((p) => !provider || p === provider)
                          .map((p) => (
                            <PaymentProviderBadge key={p} provider={p} size="sm" />
                          ))}
                      </span>
                    </div>
                  </Field>

                  {nameLocked ? (
                    <ProvidedRow label={t("namePh")} value={effectiveName} />
                  ) : (
                    <Field id="checkout-name" label={t("nameOptional")}>
                      <input
                        id="checkout-name"
                        type="text"
                        value={name}
                        onChange={(e) => onNameChange(e.target.value)}
                        className="checkout-field"
                        autoComplete="name"
                      />
                    </Field>
                  )}
                </fieldset>

                {onRememberChange ? (
                  <div className="mt-6">
                    <RememberCheckbox checked={remember} onChange={onRememberChange} hint={t("rememberHint")} />
                  </div>
                ) : null}
                <div className={onRememberChange ? "mt-6 space-y-3" : "mt-7 space-y-3"}>
                  {error ? <CheckoutInlineAlert message={error} /> : null}
                  <CheckoutPayButton
                    type="submit"
                    loading={submitting}
                    loadingLabel={t("initiating")}
                    style={payBtnStyle}
                  >
                    {t("payAmount", { amount: amountLabel })}
                  </CheckoutPayButton>
                  {onPayWithCard ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!previewMode) onPayWithCard();
                      }}
                      disabled={
                        previewMode || submitting || cardLoading || !emailFormatOk
                      }
                      className="checkout-outline-btn w-full"
                    >
                      {cardLoading ? <Spinner size="sm" label="" /> : null}
                      {t("payWithCard")}
                    </button>
                  ) : null}
                </div>
              </form>
            )}

            {phase === "sms" && (
              <section className="checkout-phase-enter space-y-4">
                <h2 className="text-lg font-semibold">{t("smsTitle")}</h2>
                <p className="text-sm text-ink-soft">
                  {t("smsDesc", { phone: masked })}
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder={t("smsPh")}
                  value={smsCode}
                  onChange={(e) => onSmsCodeChange(e.target.value)}
                  className="checkout-field text-center tracking-widest"
                />
                <button
                  type="button"
                  onClick={onCancel}
                  className="cursor-pointer text-sm text-danger underline"
                >
                  {t("cancel")}
                </button>
                {error ? <CheckoutInlineAlert message={error} /> : null}
                <CheckoutPayButton
                  loading={smsSubmitting}
                  loadingLabel={t("smsSubmit")}
                  disabled={!smsCode.trim()}
                  onClick={onSmsSubmit}
                  style={payBtnStyle}
                >
                  {t("confirm")}
                </CheckoutPayButton>
              </section>
            )}

            {phase === "prompt" && (
              <section className="checkout-phase-enter">
                <h1 className="text-xl font-semibold tracking-tight">{t("approveTitle")}</h1>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                  {digits
                    ? t("approveNote", { amount: amountLabel, phone: masked })
                    : t("approveNoteNoPhone", { amount: amountLabel })}
                </p>
                <ol className="mt-6 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed marker:text-ink-soft">
                  <li className="pl-1.5">{t("step1")}</li>
                  <li className="pl-1.5">{t("step3")}</li>
                </ol>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  {t("ussdStep", { code: ussdCode(provider) })}
                </p>
                <div
                  role="status"
                  className="mt-7 flex items-start gap-3 rounded-[5px] bg-surface px-4 py-3.5 text-sm leading-relaxed"
                >
                  <span className="mt-1 shrink-0">
                    <Spinner size="md" label="" />
                  </span>
                  <span>
                    {t("pollNote", { wallet: pollWalletLabel || walletName })}
                    <span className="block text-ink-soft">{t("pollAutoNote")}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCancel}
                  className="mt-4 w-full cursor-pointer py-2.5 text-sm text-ink-soft hover:text-ink"
                >
                  {t("cancel")}
                </button>
              </section>
            )}

            {phase === "unconfirmed" && (
              <section className="checkout-phase-enter space-y-4 text-center">
                <CheckoutStatusIcon variant="pending" />
                <h1 className="text-xl font-semibold tracking-tight">{t("unconfirmedHeading")}</h1>
                <p className="text-[15px] leading-relaxed text-ink-soft">
                  {t("unconfirmedNote")}
                </p>
                <CheckoutPayButton onClick={onCheckAgain} style={payBtnStyle}>
                  {t("checkAgain")}
                </CheckoutPayButton>
              </section>
            )}

            {phase === "failed" && (
              <section className="checkout-phase-enter space-y-4 text-center">
                <CheckoutStatusIcon variant="error" />
                <h1 className="text-xl font-semibold tracking-tight">{t("failedHeading")}</h1>
                <p className="text-sm text-ink-soft">
                  {t("failNote", { phone: masked })}
                </p>
                <p className="text-sm text-ink-soft">{t("failHelp")}</p>
                <CheckoutPayButton onClick={onReset} style={payBtnStyle}>
                  {t("tryAgain")}
                </CheckoutPayButton>
              </section>
            )}
          </div>
          <div className="mx-auto mt-10 flex w-full max-w-[400px] justify-center lg:hidden">
            <CheckoutFooter inline />
          </div>
        </main>
      </div>
    </div>
  );
}

function ProvidedRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-ink-soft">{label}</p>
      <p className="mt-1 break-words text-[15px] text-ink">{value}</p>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-soft">
        {label}
      </label>
      {children}
      {error || hint ? (
        <p
          id={`${id}-note`}
          aria-live="polite"
          className={cn(
            "mt-1.5 text-[13px] leading-snug",
            error ? "text-danger" : "text-ink-soft"
          )}
        >
          {error || hint}
        </p>
      ) : null}
    </div>
  );
}

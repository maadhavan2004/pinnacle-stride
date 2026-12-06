'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button, Card, Input, Textarea, Select, FormField } from '@ps/ui';
import {
  inquirySchema,
  InquiryInput,
  ServiceType,
  ServiceTypeEnum,
  ServiceTypeLabels,
  BudgetRange,
  BudgetRangeLabels,
  TimelineOption,
  TimelineOptionEnum,
  TimelineOptionLabels,
} from '@ps/schemas';
import { AlertCircle, Send } from 'lucide-react';

export const ContactForm: React.FC = () => {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get('service') as ServiceType | null;

  const [formData, setFormData] = useState<Partial<InquiryInput>>({
    fullName: '',
    email: '',
    company: '',
    serviceType:
      preselectedService && ServiceTypeEnum.options.includes(preselectedService)
        ? preselectedService
        : undefined,
    otherServiceDetails: '',
    budgetRange: undefined,
    timeline: 'FLEXIBLE',
    message: '',
    consent: false,
    website: '', // Honeypot field
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isJustSubmitted, setIsJustSubmitted] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (preselectedService && ServiceTypeEnum.options.includes(preselectedService)) {
      setFormData((prev) => ({ ...prev, serviceType: preselectedService }));
    }
  }, [preselectedService]);

  const handleChange = <K extends keyof InquiryInput>(
    field: K,
    value: InquiryInput[K] | undefined
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const isOthersSelected = formData.serviceType === 'OTHER_CONSULTATION';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    // Manual check for initial neutral placeholders
    const newErrors: Record<string, string> = {};
    if (!formData.serviceType) {
      newErrors.serviceType = 'Please select a service category';
    }
    if (!formData.budgetRange) {
      newErrors.budgetRange = 'Please select your indicative budget';
    }

    const result = inquirySchema.safeParse(formData);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0]?.toString();
        if (fieldName && !newErrors[fieldName]) {
          newErrors[fieldName] = issue.message;
        }
      });
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstField = Object.keys(newErrors)[0];
      if (firstField) {
        const el = document.querySelector(`[name="${firstField}"]`) as HTMLElement;
        el?.focus();
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const response = await fetch(`${apiUrl}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });

      if (!response.ok) {
        let detail = 'Failed to submit inquiry. Please try again.';
        try {
          const errorData = await response.json();
          detail = errorData.detail || errorData.message || detail;
        } catch {
          // ignore parse error
        }
        throw new Error(detail);
      }

      setIsJustSubmitted(true);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setIsSuccess(true);
      } else {
        submitTimerRef.current = window.setTimeout(() => {
          setIsJustSubmitted(false);
          setIsSuccess(true);
        }, 650);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      setApiError(
        message && !message.toLowerCase().includes('failed to fetch')
          ? message
          : 'Unable to reach our inquiry server right now. Please try submitting again, or email hello@pinnaclestride.com directly.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="p-8 md:p-10 text-center space-y-5">
        <div role="status" aria-live="polite" className="sr-only">
          Inquiry received. Thank you for reaching out.
        </div>
        <div className="w-12 h-12 rounded-lg bg-success/10 border border-success/25 text-success flex items-center justify-center mx-auto">
          <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
            <path
              d="M5 13l4 4L19 7"
              pathLength={1}
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ps-check-path"
            />
          </svg>
        </div>
        <div className="space-y-2">
          <h2 className="text-h2 font-semibold text-text">Inquiry received</h2>
          <p className="text-body text-text-muted max-w-md mx-auto leading-relaxed">
            Thank you for reaching out. A senior engineer will review your requirements and reply
            within <strong className="font-medium text-text">2 business days</strong>.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-bg border border-border text-caption text-text-muted max-w-sm mx-auto space-y-1 text-left">
          <div>
            Service:{' '}
            <span className="text-text font-medium">
              {formData.serviceType ? ServiceTypeLabels[formData.serviceType] : 'Selected service'}
            </span>
          </div>
          <div>
            Budget:{' '}
            <span className="text-accent-ink font-medium">
              {formData.budgetRange ? BudgetRangeLabels[formData.budgetRange] : 'Indicative'}
            </span>
          </div>
        </div>

        <div className="pt-2">
          <Button
            size="md"
            variant="secondary"
            onClick={() => {
              setIsSuccess(false);
              setFormData({
                fullName: '',
                email: '',
                company: '',
                serviceType: undefined,
                otherServiceDetails: '',
                budgetRange: undefined,
                timeline: 'FLEXIBLE',
                message: '',
                consent: false,
                website: '',
              });
            }}
          >
            Submit another inquiry
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 md:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="sr-only" aria-live="polite">
          {isSubmitting
            ? 'Sending project inquiry.'
            : isJustSubmitted
              ? 'Inquiry received.'
              : apiError
                ? apiError
                : ''}
        </div>

        {apiError && (
          <div
            role="alert"
            className="ps-error-enter p-3.5 rounded-lg bg-danger/10 border border-danger/25 text-danger text-caption flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        )}

        {/* Honeypot field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website-hp">Website</label>
          <input
            id="website-hp"
            type="text"
            name="website"
            value={formData.website || ''}
            onChange={(e) => handleChange('website', e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* 1. Full Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Full name"
            required
            floating
            filled={Boolean(formData.fullName)}
            valid={
              !errors.fullName &&
              Boolean(
                formData.fullName &&
                formData.fullName.trim().length >= 2 &&
                formData.fullName.trim().length <= 120
              )
            }
            error={errors.fullName}
          >
            {(id, describedBy) => (
              <Input
                id={id}
                name="fullName"
                placeholder="Alex Sharma"
                value={formData.fullName || ''}
                onChange={(e) => handleChange('fullName', e.target.value)}
                aria-describedby={describedBy}
                error={!!errors.fullName}
                required
              />
            )}
          </FormField>

          <FormField
            label="Email address"
            required
            floating
            filled={Boolean(formData.email)}
            valid={
              !errors.email &&
              Boolean(formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()))
            }
            error={errors.email}
          >
            {(id, describedBy) => (
              <Input
                id={id}
                name="email"
                type="email"
                placeholder="alex@company.com"
                value={formData.email || ''}
                onChange={(e) => handleChange('email', e.target.value)}
                aria-describedby={describedBy}
                error={!!errors.email}
                required
              />
            )}
          </FormField>
        </div>

        {/* 2. Company Name */}
        <FormField
          label="Company or project name (optional)"
          floating
          filled={Boolean(formData.company)}
          error={errors.company}
        >
          {(id, describedBy) => (
            <Input
              id={id}
              name="company"
              placeholder="Acme Tech Labs"
              value={formData.company || ''}
              onChange={(e) => handleChange('company', e.target.value)}
              aria-describedby={describedBy}
            />
          )}
        </FormField>

        {/* 3. Service Scope */}
        <FormField label="Service scope" required error={errors.serviceType}>
          {(id, describedBy) => (
            <Select
              id={id}
              name="serviceType"
              value={formData.serviceType || ''}
              onChange={(e) => handleChange('serviceType', e.target.value as ServiceType)}
              aria-describedby={describedBy}
              error={!!errors.serviceType}
              required
            >
              <option value="" disabled>
                Select service category...
              </option>
              {ServiceTypeEnum.options.map((serviceKey) => (
                <option key={serviceKey} value={serviceKey}>
                  {ServiceTypeLabels[serviceKey]}
                </option>
              ))}
            </Select>
          )}
        </FormField>

        {/* 3B. Dynamic "Others" Explanation */}
        {isOthersSelected && (
          <div className="p-4 rounded-lg bg-bg-subtle border border-border space-y-2">
            <FormField
              label="Describe the technology or solution you have in mind"
              required
              valid={
                !errors.otherServiceDetails &&
                Boolean(
                  formData.otherServiceDetails && formData.otherServiceDetails.trim().length >= 5
                )
              }
              error={errors.otherServiceDetails}
              helperText="Share platforms, workflows, or custom integrations not covered above."
            >
              {(id, describedBy) => (
                <Textarea
                  id={id}
                  name="otherServiceDetails"
                  rows={3}
                  placeholder="Describe the system, platform, or workflow..."
                  value={formData.otherServiceDetails || ''}
                  onChange={(e) => handleChange('otherServiceDetails', e.target.value)}
                  aria-describedby={describedBy}
                  error={!!errors.otherServiceDetails}
                  required={isOthersSelected}
                />
              )}
            </FormField>
          </div>
        )}

        {/* 4. Indicative Budget & Timeline */}
        <div className="grid grid-cols-1 gap-4">
          <FormField label="Indicative budget" required error={errors.budgetRange}>
            {(id, describedBy) => (
              <Select
                id={id}
                name="budgetRange"
                value={formData.budgetRange || ''}
                onChange={(e) => handleChange('budgetRange', e.target.value as BudgetRange)}
                aria-describedby={describedBy}
                error={!!errors.budgetRange}
                required
              >
                <option value="" disabled>
                  Select indicative budget...
                </option>
                <option value="RANGE_1K_5K">₹1,000 – ₹5,000</option>
                <option value="RANGE_5K_10K">₹5,001 – ₹10,000</option>
                <option value="RANGE_10K_25K">₹10,001 – ₹25,000</option>
                <option value="RANGE_25K_50K">₹25,001 – ₹50,000</option>
                <option value="RANGE_50K_1L">₹50,001 – ₹1,00,000</option>
                <option value="RANGE_1L_2_5L">₹1,00,001 – ₹2,50,000</option>
                <option value="RANGE_2_5L_5L">₹2,50,001 – ₹5,00,000</option>
                <option value="ABOVE_5L">Above ₹5,00,000</option>
                <option value="NOT_SURE">Not sure yet / Need guidance</option>
              </Select>
            )}
          </FormField>

          <FormField label="Target timeline">
            {(id, describedBy) => (
              <Select
                id={id}
                name="timeline"
                value={formData.timeline || 'FLEXIBLE'}
                onChange={(e) => handleChange('timeline', e.target.value as TimelineOption)}
                aria-describedby={describedBy}
              >
                {TimelineOptionEnum.options.map((t) => (
                  <option key={t} value={t}>
                    {TimelineOptionLabels[t]}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        </div>

        {/* 5. Requirements Description */}
        <FormField
          label="Project requirements & objectives"
          required
          floating
          filled={Boolean(formData.message)}
          valid={
            !errors.message &&
            Boolean(
              formData.message &&
              formData.message.trim().length >= 20 &&
              formData.message.trim().length <= 5000
            )
          }
          error={errors.message}
          helperText={`${(formData.message || '').length}/5000 characters (minimum 20 characters)`}
        >
          {(id, describedBy) => (
            <Textarea
              id={id}
              name="message"
              rows={4}
              placeholder="Describe what you want to build, existing systems, target milestones, and key challenges..."
              value={formData.message || ''}
              onChange={(e) => handleChange('message', e.target.value)}
              aria-describedby={describedBy}
              error={!!errors.message}
              required
            />
          )}
        </FormField>

        {/* 6. Privacy Consent Checkbox */}
        <div className="space-y-1.5">
          <label className="flex items-start gap-3 cursor-pointer min-h-[44px] py-1">
            <input
              type="checkbox"
              name="consent"
              checked={formData.consent || false}
              onChange={(e) => handleChange('consent', e.target.checked)}
              className="w-4 h-4 mt-1 rounded border border-border-control accent-accent focus:outline-none focus:ring-2 focus:ring-accent shrink-0"
              required
            />
            <span className="text-caption text-text-muted leading-relaxed">
              I agree to the processing of my contact details so PinnacleStride can review this
              inquiry and respond in accordance with the{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text underline underline-offset-2 hover:text-accent-ink transition-colors duration-fast ease-out"
              >
                Privacy Policy
              </a>
              .
            </span>
          </label>
          {errors.consent && (
            <p
              role="alert"
              className="ps-error-enter text-caption font-medium text-danger pl-7 flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errors.consent}</span>
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            variant="primary"
            isLoading={isSubmitting}
            disabled={isJustSubmitted}
            className="w-full relative"
          >
            <span
              className={`inline-flex items-center gap-2 transition-opacity duration-fast ease-out ${
                isJustSubmitted ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <span>Send project inquiry</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </span>
            {isJustSubmitted && (
              <span className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                  <path
                    d="M5 13l4 4L19 7"
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ps-check-path"
                  />
                </svg>
              </span>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};

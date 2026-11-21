import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Crown, UserPlus } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usersApi } from '../api/usersApi';
import { packagesApi } from '../api/packagesApi';
import { ApiError } from '../api/http';
import { buildMemberRegisterSchema } from '../utils/validators';
import { formatCurrencyVnd, formatPackageOptionLabel } from '../utils/format';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { BlockCard } from '../components/ui/BlockCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FormErrorSummary, FormField, inputBaseClass } from '../components/ui/FormField';
import { useToast } from '../components/ui/ToastProvider';

type RegisterFormValues = {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  gender: string;
  dateOfBirth?: string | null;
  address?: string | null;
  heightCm?: number;
  weightKg?: number;
  fitnessGoal?: string | null;
  healthNotes?: string | null;
  membershipPackage: string;
};

export function RegisterPage() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPkg = searchParams.get('package') || 'Basic';

  const summaryRef = useRef<HTMLDivElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const packagesQuery = useQuery({
    queryKey: ['packages', { activeOnly: true }],
    queryFn: () => packagesApi.getAll(true),
  });

  const schema = useMemo(() => buildMemberRegisterSchema(t), [t]);
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      fullName: '',
      phone: '',
      gender: 'Male',
      membershipPackage: initialPkg,
      dateOfBirth: '',
      address: '',
      fitnessGoal: '',
      healthNotes: '',
    },
  });

  const selectedPackageCode = watch('membershipPackage');
  const packages = packagesQuery.data ?? [];
  const selectedPackage = packages.find(
    (p) => p.code.toLowerCase() === (selectedPackageCode || '').toLowerCase()
  );

  const errorList = Object.entries(errors)
    .filter(([, err]) => Boolean(err?.message))
    .map(([field, err]) => ({ field, message: String(err?.message) }));

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await usersApi.register({
        ...values,
        dateOfBirth: values.dateOfBirth || null,
        address: values.address || null,
        heightCm: values.heightCm ?? null,
        weightKg: values.weightKg ?? null,
        fitnessGoal: values.fitnessGoal || null,
        healthNotes: values.healthNotes || null,
      });
      showToast('success', t.auth.registerSuccess);
      navigate('/login');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          for (const [field, msgs] of Object.entries(err.fieldErrors)) {
            if (msgs.length > 0) {
              setError(field as keyof RegisterFormValues, { message: msgs[0] });
            }
          }
        }
        setServerError(err.message);
      } else {
        setServerError(t.common.networkError);
      }
      window.setTimeout(() => summaryRef.current?.focus(), 0);
    }
  };

  const onInvalid = () => {
    window.setTimeout(() => summaryRef.current?.focus(), 0);
  };

  return (
    <div className="min-h-dvh bg-black text-[var(--text-primary)]">
      <PublicNavbar />

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <BlockCard accent="primary" className="space-y-6 p-6 sm:p-8">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold uppercase text-white sm:text-4xl">
              {t.auth.registerTitle}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">{t.auth.registerSubtitle}</p>
          </div>

          <FormErrorSummary ref={summaryRef} errors={errorList} serverMessage={serverError} />

          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="username" label={t.members.username} required error={errors.username?.message}>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? 'username-error' : undefined}
                  {...register('username')}
                />
              </FormField>

              <FormField id="email" label={t.members.email} required error={errors.email?.message}>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  {...register('email')}
                />
              </FormField>

              <FormField id="password" label={t.members.password} required error={errors.password?.message}>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  {...register('password')}
                />
              </FormField>

              <FormField id="fullName" label={t.members.fullName} required error={errors.fullName?.message}>
                <input
                  id="fullName"
                  type="text"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  {...register('fullName')}
                />
              </FormField>

              <FormField id="phone" label={t.members.phone} required error={errors.phone?.message}>
                <input
                  id="phone"
                  type="tel"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  {...register('phone')}
                />
              </FormField>

              <FormField id="gender" label={t.members.gender} error={errors.gender?.message}>
                <select id="gender" className={inputBaseClass} {...register('gender')}>
                  <option value="Male">{t.enums.gender.Male}</option>
                  <option value="Female">{t.enums.gender.Female}</option>
                  <option value="Other">{t.enums.gender.Other}</option>
                </select>
              </FormField>

              <FormField id="membershipPackage" label={t.members.membershipPackage}>
                <select id="membershipPackage" className={inputBaseClass} {...register('membershipPackage')}>
                  {packages.length > 0 ? (
                    packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.code}>
                        {formatPackageOptionLabel(pkg, lang)}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Basic">{t.enums.package.Basic}</option>
                      <option value="VIP">{t.enums.package.VIP}</option>
                      <option value="Diamond">{t.enums.package.Diamond}</option>
                    </>
                  )}
                </select>
              </FormField>

              <FormField id="dateOfBirth" label={t.members.dateOfBirth}>
                <input id="dateOfBirth" type="date" className={inputBaseClass} {...register('dateOfBirth')} />
              </FormField>

              <FormField id="heightCm" label={t.members.heightCm} error={errors.heightCm?.message}>
                <input
                  id="heightCm"
                  type="number"
                  step="0.1"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.heightCm)}
                  aria-describedby={errors.heightCm ? 'heightCm-error' : undefined}
                  {...register('heightCm')}
                />
              </FormField>

              <FormField id="weightKg" label={t.members.weightKg} error={errors.weightKg?.message}>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  className={inputBaseClass}
                  aria-invalid={Boolean(errors.weightKg)}
                  aria-describedby={errors.weightKg ? 'weightKg-error' : undefined}
                  {...register('weightKg')}
                />
              </FormField>
            </div>

            {selectedPackage ? (
              <div className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <span className="font-display text-lg font-bold uppercase text-white">
                      {selectedPackage.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="primary">
                      {formatCurrencyVnd(selectedPackage.price, lang)} / {selectedPackage.durationMonths}{' '}
                      {t.landing.packageMonthsSuffix}
                    </Badge>
                    <Badge tone="secondary">
                      +{selectedPackage.includedPtSessions} PT
                    </Badge>
                  </div>
                </div>
                {selectedPackage.description ? (
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    {selectedPackage.description}
                  </p>
                ) : null}
              </div>
            ) : null}

            <FormField id="address" label={t.members.address} error={errors.address?.message}>
              <input id="address" type="text" className={inputBaseClass} {...register('address')} />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="fitnessGoal" label={t.members.fitnessGoal}>
                <input id="fitnessGoal" type="text" className={inputBaseClass} {...register('fitnessGoal')} />
              </FormField>
              <FormField id="healthNotes" label={t.members.healthNotes}>
                <input id="healthNotes" type="text" className={inputBaseClass} {...register('healthNotes')} />
              </FormField>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              className="w-full"
              icon={<UserPlus className="h-4 w-4" />}
            >
              {t.auth.createAccount}
            </Button>
          </form>

          <div className="border-t border-[var(--border-subtle)] pt-4 text-center text-sm">
            <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
              {t.auth.alreadyHaveAccount}
            </Link>
          </div>
        </BlockCard>
      </main>
    </div>
  );
}

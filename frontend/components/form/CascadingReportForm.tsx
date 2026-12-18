'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Pencil, Send } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { DateTimePicker } from '@/components/ui/DateTimePicker';

type Choice = { id: string; nameBn?: string | null; nameEn?: string | null };

export function CascadingReportForm({
  onSuccess,
  initialDistrict,
  initialDivision,
}: {
  onSuccess?: () => void;
  initialDistrict?: string | null;
  initialDivision?: string | null;
}) {
  const { lang, toBanglaNumber: num } = useI18n();
  const say = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const name = (item?: Choice) =>
    item && (say(item.nameBn || '', item.nameEn || '') || item.nameEn || item.nameBn);
  const client = useQueryClient();
  const top = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [chosenDivision, setDivision] = useState<string>();
  const [chosenDistrict, setDistrict] = useState<string>();
  const [upazilaId, setUpazila] = useState('');
  const [departmentId, setDepartment] = useState('');
  const [complaintTypeId, setType] = useState('');
  const [story, setStory] = useState('');
  const [officer, setOfficer] = useState('');
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [lossType, setLoss] = useState('DIRECT_BRIBE');
  const [warning, setWarning] = useState('');
  const steps = [
    say('স্থান', 'Location'),
    say('দপ্তর', 'Office'),
    say('বিবরণ', 'Details'),
    say('পর্যালোচনা', 'Review'),
  ];
  const losses = [
    ['DIRECT_BRIBE', say('সরাসরি ঘুষ', 'Direct bribe')],
    ['SPEED_MONEY', say('দ্রুত সেবার জন্য টাকা', 'Speed money')],
    ['EXTORTION', say('চাঁদাবাজি', 'Extortion')],
    ['UNOFFICIAL_FEE', say('অবৈধ ফি', 'Unofficial fee')],
    ['HARASSMENT_COST', say('হয়রানির খরচ', 'Cost of harassment')],
  ];
  const config = useQuery({
    queryKey: ['public-system-config'],
    queryFn: api.getSystemConfig,
    staleTime: 30000,
  });
  const divisions = useQuery({ queryKey: ['divisions'], queryFn: api.getDivisions, staleTime: Infinity });
  const division =
    chosenDivision ?? divisions.data?.find((item) => item.nameBn === initialDivision)?.id ?? '';
  const districts = useQuery({
    queryKey: ['districts', division],
    queryFn: () => api.getDistricts(division),
    enabled: !!division,
  });
  const district =
    chosenDistrict ?? districts.data?.find((item) => item.nameBn === initialDistrict)?.id ?? '';
  const areas = useQuery({
    queryKey: ['upazilas', district],
    queryFn: () => api.getUpazilas(district),
    enabled: !!district,
  });
  const offices = useQuery({ queryKey: ['departments'], queryFn: api.getDepartments, staleTime: Infinity });
  const types = useQuery({
    queryKey: ['departments', departmentId, 'complaintTypes'],
    queryFn: () => api.getComplaintTypes(departmentId),
    enabled: !!departmentId,
  });
  const categories = types.data?.complaintTypes;
  const paused = config.data?.featureFlags?.publicSubmissions === false;
  const description =
    story.trim() +
    (officer.trim() ? '\n\n[সংশ্লিষ্ট কর্মকর্তা / সূত্র]: ' + officer.trim() : '') +
    (date ? '\n[ঘটনার সময়কাল]: ' + date : '');
  function go(index: number) {
    setWarning('');
    setStep(index);
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: 'start' });
    });
  }
  const send = useMutation({
    mutationFn: api.createReport,
    retry: false,
    onSuccess: () => {
      for (const key of ['reports', 'heatmap', 'national-statistics-heatmap'])
        client.invalidateQueries({ queryKey: [key] });
      go(4);
    },
    onError: () =>
      setWarning(
        say(
          'জমা দেওয়া যায়নি। তথ্যগুলো দেখে আবার চেষ্টা করুন।',
          'Could not submit your report. Check the details and try again.',
        ),
      ),
  });
  function advance() {
    if (send.isPending || paused) return;
    if (step === 0 && !upazilaId)
      return setWarning(say('বিভাগ, জেলা ও উপজেলা নির্বাচন করুন।', 'Choose a division, district and upazila.'));
    if (step === 1 && !complaintTypeId)
      return setWarning(say('দপ্তর ও অভিযোগের ধরন নির্বাচন করুন।', 'Choose an office and a complaint type.'));
    if (step === 2 && story.trim().length < 20)
      return setWarning(
        say('অন্তত ২০ অক্ষরে ঘটনাটি লিখুন।', 'Describe what happened in at least 20 characters.'),
      );
    if (description.length > 2000 && step === 2)
      return setWarning(
        say(
          'তারিখ ও পদবিসহ ২০০০ অক্ষরের মধ্যে লিখুন।',
          'Shorten the details to 2,000 characters including the date and officer.',
        ),
      );
    if (step < 3) return go(step + 1);
    if (config.isError || config.isPending || !upazilaId || !complaintTypeId) return;
    send.mutate({
      upazilaId,
      departmentId,
      complaintTypeId,
      description,
      bribeAmount: Number(amount) || null,
      lossType: Number(amount) ? lossType : undefined,
    });
  }
  function field(
    label: string,
    value: string,
    change: (value: string) => void,
    items?: Choice[],
    enabled = true,
  ) {
    return (
      <label>
        {label}
        <select
          value={value}
          disabled={!enabled || !items?.length}
          onChange={(e) => {
            change(e.target.value);
            setWarning('');
          }}
        >
          <option value="">
            {!enabled
              ? say('আগের ধাপ পূরণ করুন', 'Complete the previous field')
              : !items
                ? say('লোড হচ্ছে…', 'Loading…')
                : items.length
                  ? say('বেছে নিন', 'Choose one')
                  : say('কোনো তথ্য নেই', 'No options available')}
          </option>
          {items?.map((item) => (
            <option key={item.id} value={item.id}>
              {name(item)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const failed = (
    step === 0 ? [divisions, districts, areas] : step === 1 ? [offices, types] : step === 3 ? [config] : []
  ).find((q) => q.isError);
  const location = [
    name(divisions.data?.find((v) => v.id === division)),
    name(districts.data?.find((v) => v.id === district)),
    name(areas.data?.find((v) => v.id === upazilaId)),
  ].join(' / ');
  const office = [
    name(offices.data?.find((v) => v.id === departmentId)),
    name(categories?.find((v) => v.id === complaintTypeId)),
  ].join(' · ');
  const summary = [
    location,
    office,
    [
      story.trim(),
      officer.trim(),
      date,
      Number(amount) > 0
        ? losses.find((v) => v[0] === lossType)?.[1] + ' ৳' + num(Number(amount).toLocaleString('en-US'))
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
  ];
  return (
    <div className="wizard" ref={top} tabIndex={-1}>
      {step === 4 ? (
        <section className="receipt" role="status">
          <CheckCircle2 size={48} />
          <h2>{say('অভিযোগ জমা হয়েছে', 'Report received')}</h2>
          {send.data?.id && (
            <p>
              {say('অভিযোগ নম্বর', 'Report reference')}{' '}
              <strong>#{send.data.id.slice(0, 8).toUpperCase()}</strong>
            </p>
          )}
          <p>
            {say(
              'সময় নিয়ে অভিজ্ঞতা জানানোর জন্য ধন্যবাদ।',
              'Thank you for taking the time to share your experience.',
            )}
          </p>
          {onSuccess ? (
            <button className="cta" onClick={onSuccess}>
              {say('বন্ধ করুন', 'Done')}
            </button>
          ) : (
            <Link className="cta" href="/">
              {say('ফিডে ফিরুন', 'Return to feed')}
            </Link>
          )}
          <button
            className="subtle"
            onClick={() => {
              setDivision('');
              setDistrict('');
              setUpazila('');
              setDepartment('');
              setType('');
              setStory('');
              setOfficer('');
              setDate('');
              setAmount('');
              setLoss('DIRECT_BRIBE');
              send.reset();
              go(0);
            }}
          >
            {say('আরেকটি অভিযোগ', 'File another report')}
          </button>
        </section>
      ) : (
        <>
          <ol>
            {steps.map((label, i) => (
              <li key={i} aria-current={step === i ? 'step' : undefined}>
                <button type="button" disabled={i >= step || send.isPending} onClick={() => go(i)}>
                  <span>{i < step ? <Check size={15} /> : num(i + 1)}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              advance();
            }}
          >
            <h2>
              {
                [
                  say('ঘটনাটি কোথায় ঘটেছে?', 'Where did this happen?'),
                  say('কোন দপ্তরে সেবা নিতে গিয়েছিলেন?', 'Which office was involved?'),
                  say('কী ঘটেছিল?', 'What happened?'),
                  say('তথ্যগুলো মিলিয়ে নিন', 'Check your report'),
                ][step]
              }
            </h2>
            {step === 0 && (
              <>
                <p>
                  {say(
                    'যেখানে সেবা নিতে গিয়েছিলেন সেই এলাকার তথ্য দিন।',
                    'Choose the location where you sought the service.',
                  )}
                </p>
                {field(
                  say('বিভাগ', 'Division'),
                  division,
                  (v) => {
                    setDivision(v);
                    setDistrict('');
                    setUpazila('');
                  },
                  divisions.data,
                )}
                {field(
                  say('জেলা', 'District'),
                  district,
                  (v) => {
                    setDistrict(v);
                    setUpazila('');
                  },
                  districts.data,
                  !!division,
                )}
                {field(
                  say('উপজেলা বা থানা', 'Upazila or thana'),
                  upazilaId,
                  setUpazila,
                  areas.data,
                  !!district,
                )}
              </>
            )}
            {step === 1 && (
              <>
                {field(
                  say('সরকারি দপ্তর', 'Government office'),
                  departmentId,
                  (v) => {
                    setDepartment(v);
                    setType('');
                  },
                  offices.data,
                )}
                {field(
                  say('অভিযোগের ধরন', 'Complaint type'),
                  complaintTypeId,
                  setType,
                  categories,
                  !!departmentId,
                )}
              </>
            )}
            {step === 2 && (
              <>
                <p>
                  {say(
                    'নাম, ঠিকানা বা ফোন নম্বর লিখবেন না।',
                    'Leave out your name, address and phone number.',
                  )}
                </p>
                <label>
                  {say('ঘটনার বিবরণ', 'Description')}
                  <textarea
                    rows={5}
                    maxLength={2000}
                    value={story}
                    onChange={(e) => {
                      setStory(e.target.value);
                      setWarning('');
                    }}
                  />
                </label>
                <p>
                  {say('অন্তত ২০ অক্ষর', 'Minimum 20 characters')} · {num(description.length)} / {num(2000)}
                </p>
                <fieldset>
                  <legend>{say('অতিরিক্ত তথ্য (ঐচ্ছিক)', 'Additional details (optional)')}</legend>
                  <label>
                    {say('কর্মকর্তার নাম বা পদবি', 'Officer name or title')}
                    <input value={officer} onChange={(e) => setOfficer(e.target.value)} />
                  </label>
                  <DateTimePicker
                    label={say('ঘটনার তারিখ', 'Incident date')}
                    value={date}
                    onChange={setDate}
                  />
                  <label>
                    {say('টাকার পরিমাণ (৳)', 'Amount in taka (৳)')}
                    <input
                      type="number"
                      min="0"
                      max="1000000000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </label>
                  <div className="amounts">
                    {[500, 1000, 2500, 5000, 10000, 25000, 50000, 100000].map((n) => (
                      <button
                        type="button"
                        key={n}
                        aria-pressed={Number(amount) === n}
                        onClick={() => setAmount(Number(amount) === n ? '' : String(n))}
                      >
                        ৳{num(n.toLocaleString('en-US'))}
                      </button>
                    ))}
                  </div>
                  {Number(amount) > 0 && (
                    <label>
                      {say('আর্থিক দাবির ধরন', 'Type of payment')}
                      <select value={lossType} onChange={(e) => setLoss(e.target.value)}>
                        {losses.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </fieldset>
              </>
            )}
            {step === 3 && (
              <>
                <p>
                  {say(
                    'অভিযোগটি প্রকাশিত হতে পারে। ব্যক্তিগত তথ্য থাকলে সরিয়ে দিন।',
                    'Your report may be public. Remove any details that could identify you.',
                  )}
                </p>
                {summary.map((value, i) => (
                  <section key={i} className="reviewLine">
                    <button type="button" disabled={send.isPending} onClick={() => go(i)}>
                      <Pencil size={15} />
                      {say('সম্পাদনা', 'Edit')} {steps[i]}
                    </button>
                    <p>{value}</p>
                  </section>
                ))}
              </>
            )}
            {failed && (
              <div role="alert">
                {say('তথ্য লোড করা যায়নি।', 'Could not load data.')}{' '}
                <button type="button" onClick={() => failed.refetch()}>
                  {say('আবার চেষ্টা করুন', 'Retry')}
                </button>
              </div>
            )}
            {paused && (
              <div role="alert">{say('অভিযোগ গ্রহণ সাময়িক বন্ধ।', 'Reporting is temporarily paused.')}</div>
            )}
            {warning && <div role="alert">{warning}</div>}
            <div className="journeyActions">
              {step > 0 && (
                <button
                  type="button"
                  className="subtle"
                  disabled={send.isPending}
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft size={16} />
                  {say('পেছনে', 'Back')}
                </button>
              )}
              <button
                key={step}
                type="submit"
                className="cta"
                disabled={send.isPending || paused || !!failed || (step === 3 && config.isPending)}
              >
                {send.isPending
                  ? say('জমা হচ্ছে…', 'Sending…')
                  : step === 3
                    ? say('জমা দিন', 'Submit report')
                    : step === 2
                      ? say('দেখে নিন', 'Review report')
                      : say('পরবর্তী', 'Continue')}
                {step === 3 ? <Send size={17} /> : <ArrowRight size={17} />}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

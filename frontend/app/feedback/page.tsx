'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquareHeart,
  Star,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  User,
  Tag,
  ThumbsUp,
  MessageCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { Header } from '@/components/common/Header';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { FeedbackCategory } from '@/types';

export default function FeedbackPage() {
  const { lang, t, toBanglaNumber } = useI18n();
  const queryClient = useQueryClient();

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('GENERAL');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load approved feedbacks
  const { data: approvedFeedbacks, isLoading: loadingFeedbacks } = useQuery({
    queryKey: ['approved-feedbacks'],
    queryFn: () => api.getApprovedFeedback(50),
    staleTime: 60 * 1000,
  });

  // Submit Feedback Mutation
  const submitMutation = useMutation({
    mutationFn: (data: Parameters<typeof api.submitFeedback>[0]) => api.submitFeedback(data),
    onSuccess: () => {
      setIsSubmitted(true);
      setName('');
      setMessage('');
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ['approved-feedbacks'] });
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'মতামত পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!message.trim()) {
      setErrorMessage(lang === 'bn' ? 'অনুগ্রহ করে আপনার মতামত লিখুন।' : 'Please enter your feedback message.');
      return;
    }

    submitMutation.mutate({
      name: name.trim() || undefined,
      message: message.trim(),
      rating,
      category,
    });
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'SUGGESTION':
        return t.categorySuggestion;
      case 'BUG':
        return t.categoryBug;
      case 'EXPERIENCE':
        return t.categoryExperience;
      case 'PRAISE':
        return t.categoryPraise;
      default:
        return t.categoryGeneral;
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'SUGGESTION':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'BUG':
        return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
      case 'EXPERIENCE':
        return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20';
      case 'PRAISE':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 pb-20 md:pb-8 transition-colors">
      <BreadcrumbJsonLd
        items={[
          {
            name: lang === 'bn' ? 'পরামর্শ ও প্রতিক্রিয়া' : 'Feedback & Suggestions',
            url: '/feedback',
          },
        ]}
      />
      <Header />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors bg-white dark:bg-[#121824] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs sm:text-sm font-mono font-bold border border-rose-500/20">
            <MessageSquareHeart className="w-4 h-4" />
            <span>{lang === 'bn' ? 'নাগরিক মতামত' : 'Community Voice'}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#0B0F17] bg-linear-to-br from-rose-950 via-slate-900 to-[#0B0F17] text-white p-6 sm:p-12 border border-rose-500/20 shadow-2xl relative overflow-hidden space-y-4">
          <div className="absolute right-0 top-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3 text-rose-400 font-mono text-xs sm:text-sm uppercase tracking-widest font-bold">
            <Sparkles className="w-5 h-5 text-rose-400" />
            <span>{lang === 'bn' ? 'নাগরিক অংশগ্রহণ ও প্রতিক্রিয়া' : 'Citizen Participation & Feedback'}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-siliguri max-w-4xl leading-tight">
            {t.feedbackTitle}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed font-sans">
            {t.feedbackSubtitle}
          </p>
        </div>

        {/* Feedback Section (Form + Approved Feedbacks) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Feedback Submission Form (5 Cols) */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageCircle className="w-6 h-6 text-rose-500" />
                <span>{t.feedbackSubmitTitle}</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1 font-sans">
                {lang === 'bn'
                  ? 'আপনার মতামত অ্যাডমিন অনুমোদনের পর নিচের কমিউনিটি ওয়ালে প্রদর্শিত হবে।'
                  : 'Submitted feedback will appear publicly after administrative moderation.'}
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-lg">
                  {t.feedbackSuccessTitle}
                </h4>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
                  {t.feedbackSuccessDesc}
                </p>
                <Button variant="outline" size="sm" onClick={() => setIsSubmitted(false)} className="text-sm font-bold">
                  {lang === 'bn' ? 'আরেকটি মতামত দিন' : 'Submit Another Feedback'}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Rating 5-Star Selector */}
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {t.feedbackRatingLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 text-slate-300 dark:text-slate-700 hover:scale-110 transition-transform focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            (hoverRating || rating) >= star
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-mono font-bold text-amber-500">
                      {toBanglaNumber(rating)} / {toBanglaNumber(5)}
                    </span>
                  </div>
                </div>

                {/* Name Field (Optional) */}
                <div className="space-y-2">
                  <label htmlFor="feedback-name-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {t.feedbackNameLabel}
                  </label>
                  <input
                    type="text"
                    id="feedback-name-input"
                    name="name"
                    aria-label={t.feedbackNameLabel}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.feedbackNamePlaceholder}
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 font-sans"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="space-y-2">
                  <label htmlFor="feedback-category-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {t.feedbackCategoryLabel}
                  </label>
                  <select
                    id="feedback-category-select"
                    name="category"
                    aria-label={t.feedbackCategoryLabel}
                    title={t.feedbackCategoryLabel}
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 font-sans cursor-pointer touch-manipulation"
                  >
                    <option value="GENERAL" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.categoryGeneral}</option>
                    <option value="SUGGESTION" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.categorySuggestion}</option>
                    <option value="BUG" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.categoryBug}</option>
                    <option value="EXPERIENCE" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.categoryExperience}</option>
                    <option value="PRAISE" className="bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">{t.categoryPraise}</option>
                  </select>
                </div>

                {/* Message Field */}
                <div className="space-y-2">
                  <label htmlFor="feedback-message-textarea" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                    {t.feedbackMessageLabel} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="feedback-message-textarea"
                    name="message"
                    aria-label={t.feedbackMessageLabel}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.feedbackMessagePlaceholder}
                    className="w-full px-4 py-3 rounded-xl text-base bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 font-sans resize-none leading-relaxed"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitMutation.isPending}
                  className="w-full min-h-[48px] bg-red-600 bg-linear-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-bold text-base rounded-xl shadow-lg shadow-rose-500/25 cursor-pointer"
                >
                  <Send className="w-5 h-5 mr-2" />
                  <span>{submitMutation.isPending ? t.feedbackSubmittingBtn : t.feedbackSubmitBtn}</span>
                </Button>
              </form>
            )}
          </div>

          {/* Right: Approved Community Feedback Wall (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="border-b border-slate-200 dark:border-white/10 pb-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ThumbsUp className="w-6 h-6 text-emerald-500" />
                <span>{t.feedbackWallTitle}</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-sans mt-0.5">
                {t.feedbackWallSubtitle}
              </p>
            </div>

            {loadingFeedbacks ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 rounded-xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 space-y-3">
                    <Skeleton className="w-36 h-5" />
                    <Skeleton className="w-full h-14" />
                  </div>
                ))}
              </div>
            ) : !approvedFeedbacks || approvedFeedbacks.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 text-center space-y-3 shadow-sm">
                <MessageSquareHeart className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-sans max-w-sm mx-auto">
                  {t.feedbackEmpty}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {approvedFeedbacks.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-6 rounded-2xl bg-white dark:bg-[#121824] border border-slate-200 dark:border-white/10 shadow-sm space-y-3.5 transition-all hover:border-slate-300 dark:hover:border-white/20"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400">
                          <User className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <div>
                          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            {fb.name || (lang === 'bn' ? 'বেনামী নাগরিক' : 'Anonymous Citizen')}
                          </span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 sm:w-5 sm:h-5 ${
                              s <= fb.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                      {fb.message}
                    </p>

                    <div className="flex items-center justify-between pt-2 text-xs sm:text-sm text-slate-400 border-t border-slate-100 dark:border-white/5">
                      <span className={`px-2.5 py-1 rounded-full border text-xs font-bold ${getCategoryColor(fb.category)}`}>
                        {getCategoryLabel(fb.category)}
                      </span>
                      <span className="font-mono">
                        {new Date(fb.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </main>
    </div>
  );
}

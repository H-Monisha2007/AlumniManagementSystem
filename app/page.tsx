'use client';

import Link from 'next/link';
import { ArrowRight, GraduationCap, Users, Briefcase, Calendar, MessageSquare, BarChart3, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">AlumniConnect</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="gap-1.5">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              Enterprise Alumni Management Platform
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
              Connect your alumni, students, and institutions in one place
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
              A comprehensive platform for networking, mentorship, job placement, event management, donations, and analytics — built for modern educational institutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/login">
                <Button size="lg" className="gap-2">
                  Sign In to Your Account <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">Create an Account</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Users, title: 'Alumni Directory', desc: 'Searchable directory with filters by batch, department, company, and skills.' },
            { icon: Briefcase, title: 'Job Portal', desc: 'Post jobs and internships, track applications, and manage placements.' },
            { icon: Calendar, title: 'Events', desc: 'Organize online, offline, and hybrid events with RSVP tracking.' },
            { icon: MessageSquare, title: 'Mentorship', desc: 'Connect students with alumni mentors and book guidance sessions.' },
            { icon: BarChart3, title: 'Analytics', desc: 'Real-time dashboards with growth, engagement, and placement insights.' },
            { icon: Shield, title: 'Role-Based Access', desc: 'Seven distinct roles with granular permissions and protected routes.' },
            { icon: GraduationCap, title: 'Profile Management', desc: 'Education, experience, skills, projects, and certificates in one profile.' },
            { icon: Users, title: 'Networking', desc: 'Build connections, send messages, and stay engaged with your community.' },
          ].map((f, i) => (
            <div key={i} className="glass-card rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6 text-sky-600 dark:text-sky-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 to-blue-700 p-12 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
          <div className="relative">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to get started?</h2>
            <p className="text-sky-100 mb-8 max-w-xl mx-auto">
              Sign in with your institution account or register as a student or alumni to join the network.
            </p>
            <Link href="/login">
              <Button size="lg" variant="secondary" className="gap-2">
                Sign In Now <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          AlumniConnect — Enterprise Alumni Management System
        </div>
      </footer>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function LPMockup() {
  const [open, setOpen] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // sync with system preference & persist choice
  useEffect(() => {
    // reduced motion
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduce(mqMotion.matches);
    setReduce(mqMotion.matches);
    mqMotion.addEventListener?.('change', onMotion);

    // color scheme
    const stored = localStorage.getItem('cheers-theme');
    if (stored) {
      setIsDark(stored === 'dark');
    } else {
      const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
      setIsDark(mqDark.matches);
    }

    return () => {
      mqMotion.removeEventListener?.('change', onMotion);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('cheers-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <div className={(isDark ? 'dark ' : '') + 'font-sans bg-white text-gray-800 dark:bg-gray-950 dark:text-gray-100'}>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-gray-900/60 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <a href="#top" className="flex items-center gap-2">
              <img src="/logo.png" alt="Cheers Sapporo" className="h-8 w-auto" />
              <span className="sr-only">Cheers Sapporo</span>
            </a>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-4 sm:gap-6 text-gray-700 dark:text-gray-200 font-medium">
              <a href="#jobs" className="hover:opacity-80">案件を探す</a>
              <a href="#post" className="hover:opacity-80">案件を登録</a>
              <Button className="bg-[#26C6DA] hover:opacity-90 text-white rounded-full px-4 sm:px-6 py-2">無料会員登録</Button>
              <button
                onClick={() => setIsDark(v => !v)}
                className="ml-2 inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm"
                aria-label="テーマ切替"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="hidden dark:block">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="dark:hidden">
                  <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m14.95 6.95-1.41-1.41M7.46 7.46 6.05 6.05m12.02 0-1.41 1.41M7.46 16.54 6.05 17.95" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span className="hidden sm:inline">{isDark ? 'Dark' : 'Light'}</span>
              </button>
            </nav>

            {/* Mobile hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={() => setIsDark(v => !v)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700"
                aria-label="テーマ切替"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="hidden dark:block">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="dark:hidden">
                  <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m14.95 6.95-1.41-1.41M7.46 7.46 6.05 6.05m12.02 0-1.41 1.41M7.46 16.54 6.05 17.95" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
              <button
                aria-label="メニュー"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 space-y-3">
              <a href="#jobs" className="block py-2" onClick={() => setOpen(false)}>案件を探す</a>
              <a href="#post" className="block py-2" onClick={() => setOpen(false)}>案件を登録</a>
              <Button className="w-full bg-[#26C6DA] hover:opacity-90 text-white rounded-xl py-3" onClick={() => setOpen(false)}>無料会員登録</Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative scroll-mt-16 bg-gradient-to-r from-[#26C6DA] to-[#AED581] text-white dark:from-[#1ba7b9] dark:to-[#cd6b6b] text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          {reduce ? (
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              はじめては 誰にでもある。
            </h1>
          ) : (
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6"
            >
              はじめては 誰にでもある。
            </motion.h1>
          )}
          <p className="text-base sm:text-xl lg:text-2xl mb-8 max-w-2xl mx-auto text-white/90">
            まずは1件。札幌でつくる初めての成功体験<br />
            -We're here for your first time.-
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Button className="bg-[#E57373] hover:opacity-90 text-white rounded-full px-8 py-4 text-base sm:text-lg">案件を登録する</Button>
            <Button className="bg-white text-[#26C6DA] hover:bg-gray-100 rounded-full px-8 py-4 text-base sm:text-lg">案件を探す</Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 text-center">
          {[
            { title: "スターター案件", desc: "駆け出しフリーランス専用の案件カテゴリで安心スタート。" },
            { title: "応援企業バッジ", desc: "地域企業による応援バッジで信頼と実績を積み上げ。" },
            { title: "安心の決済", desc: "Stripe決済と銀行振込で、透明性の高い報酬のやり取り。" }
          ].map((f, i) => (
            <Card key={i} className="rounded-2xl shadow-lg bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
              <CardContent className="p-8">
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-[#26C6DA] dark:text-[#26C6DA]">{f.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Jobs Section */}
      <section id="jobs" className="scroll-mt-16 bg-gray-50 dark:bg-gray-900 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-[#26C6DA]">スターター案件一覧</h2>
        <div className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((id) => (
            <Card key={id} className="rounded-2xl shadow-md bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg sm:text-xl mb-2 text-gray-800 dark:text-gray-100">案件タイトル {id}</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm sm:text-base">案件の概要がここに入ります。駆け出し歓迎。</p>
                <Button className="bg-[#26C6DA] hover:opacity-90 text-white rounded-full px-6 py-2">詳細を見る</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Call To Action */}
      <section id="post" className="scroll-mt-16 py-16 sm:py-24 px-4 sm:px-6 lg:px-8 text-center bg-gradient-to-r from-[#26C6DA] to-[#E57373] dark:from-[#1ba7b9] dark:to-[#b94b4b] text-white">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6">あなたの案件を登録してみませんか？</h2>
          <p className="text-base sm:text-lg mb-6 sm:mb-8 text-white/90">地域のフリーランスと一緒に、ビジネスの新しい一歩を踏み出しましょう</p>
          <Button className="bg-white text-[#26C6DA] hover:bg-gray-100 font-bold rounded-full px-8 py-4 text-base sm:text-lg">案件を登録する</Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-gray-300 dark:text-gray-400 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mb-6">
            <a href="#" className="hover:underline">利用規約</a>
            <a href="#" className="hover:underline">プライバシーポリシー</a>
            <a href="#" className="hover:underline">特商法</a>
          </div>
          <p className="text-xs sm:text-sm">© 2025 Cheers Sapporo. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { BLOOM_BLUEPRINT } from '../data/moeys';

export const BlueprintView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div>
        <h1 className="text-xl font-bold font-serif-km text-slate-900 dark:text-white">
          មគ្គុទ្ទេសក៍ប្លង់ស្តង់ដារ ១០ សំណួរ (Bloom&apos;s Taxonomy = ២០ ពិន្ទុ)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          រចនាសម្ព័ន្ធសំណួរទាំង ១០ ត្រូវបានរៀបចំតាមលំដាប់គរុកោសល្យពីកម្រិតងាយទៅកម្រិតសំយោគខ្ពស់។
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs md:text-sm">
          <thead>
            <tr className="bg-purple-50 dark:bg-purple-950/60 text-[#7C3AED] dark:text-purple-300">
              <th className="py-3 px-4 font-bold">ល.រ</th>
              <th className="py-3 px-4 font-bold">កម្រិត Bloom</th>
              <th className="py-3 px-4 font-bold">ប្រភេទសំណួរ និងទម្រង់ជាក់លាក់</th>
              <th className="py-3 px-4 font-bold text-center">ពិន្ទុ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {BLOOM_BLUEPRINT.map((row) => (
              <tr key={row.q} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-100">{row.q}</td>
                <td className="py-3 px-4 font-semibold text-[#7C3AED] dark:text-purple-400">
                  {row.level}
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.type}</td>
                <td className="py-3 px-4 font-bold text-center text-slate-800 dark:text-slate-100">
                  {row.pts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

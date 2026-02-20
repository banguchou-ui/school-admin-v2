import React, { useState } from 'react';
import { Student, CounselingRecord } from '../types';
import { X, Printer, FileText, CheckCircle, AlertTriangle, Building, CreditCard } from 'lucide-react';

interface StudentProfileModalProps {
  student: Student | null;
  onClose: () => void;
  onUpdateStudent?: (student: Student) => void;
}

const StudentProfileModal: React.FC<StudentProfileModalProps> = ({ student, onClose, onUpdateStudent }) => {
  const [reportMode, setReportMode] = useState(false);
  const [newLogSummary, setNewLogSummary] = useState('');
  const [newLogTeacher, setNewLogTeacher] = useState('');

  if (!student) return null;

  const handlePrint = () => window.print();

  const handleAddLog = () => {
      if (!newLogSummary || !newLogTeacher || !onUpdateStudent) return;
      const newRecord: CounselingRecord = {
          id: crypto.randomUUID(),
          date: new Date().toISOString().split('T')[0],
          teacherName: newLogTeacher,
          summary: newLogSummary
      };
      onUpdateStudent({ ...student, counselingRecords: [newRecord, ...student.counselingRecords] });
      setNewLogSummary('');
      setNewLogTeacher('');
  };

  // --- Immigration Report View (A4) ---
  if (reportMode) {
      return (
          <div className="fixed inset-0 bg-white z-[60] overflow-auto flex justify-center">
              <div className="w-[210mm] min-h-[297mm] p-12 bg-white shadow-none print:shadow-none relative text-black">
                  <div className="absolute top-4 right-4 no-print flex gap-2">
                      <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded">印刷 (Print)</button>
                      <button onClick={() => setReportMode(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded">閉じる</button>
                  </div>
                  
                  <h1 className="text-2xl font-serif text-center mb-8 border-b-2 border-black pb-4">留学生管理台帳 (入管提出用)</h1>
                  
                  <div className="flex gap-6 mb-8">
                      <div className="w-32 h-40 border border-black flex items-center justify-center overflow-hidden">
                          {student.photoBase64 ? <img src={student.photoBase64} className="w-full h-full object-cover" style={{transform: `scale(${student.photoTransform?.scale}) translate(${student.photoTransform?.x}px, ${student.photoTransform?.y}px)`}}/> : "写真"}
                      </div>
                      <div className="flex-1 space-y-3 font-serif">
                          <div className="flex justify-between border-b border-gray-300 pb-1">
                              <span className="w-1/2">氏名: <strong>{student.name}</strong></span>
                              <span className="w-1/2">学籍番号: {student.studentId}</span>
                          </div>
                          <div className="flex justify-between border-b border-gray-300 pb-1">
                              <span className="w-1/2">国籍: {student.nationality}</span>
                              <span className="w-1/4">性別: {student.gender}</span>
                              <span className="w-1/4">年齢: {student.age}</span>
                          </div>
                          <div className="flex justify-between border-b border-gray-300 pb-1">
                              <span className="w-1/2">在留カード番号: {student.zairyuCardNumber}</span>
                              <span className="w-1/2">在留期限: {student.visaExpiry}</span>
                          </div>
                          <div className="border-b border-gray-300 pb-1">
                              <span>住所: {student.workInfo.address || '学校寮'}</span>
                          </div>
                          <div className="border-b border-gray-300 pb-1">
                              <span>通学方法: {student.commuteMethod} (自転車登録: {student.bikeRegNumber})</span>
                          </div>
                      </div>
                  </div>

                  <table className="w-full border-collapse border border-black mb-8 font-serif text-sm">
                      <tbody>
                          <tr>
                              <th className="border border-black p-2 bg-gray-100 w-1/4">出席率</th>
                              <td className="border border-black p-2">{student.attendanceRate}% (先月: {student.attendanceLastMonth}%)</td>
                              <th className="border border-black p-2 bg-gray-100 w-1/4">クラス/年次</th>
                              <td className="border border-black p-2">{student.className} / {student.grade}</td>
                          </tr>
                          <tr>
                              <th className="border border-black p-2 bg-gray-100">成績 (GPA)</th>
                              <td className="border border-black p-2">{student.academicInfo.gpa} (単位修得: {student.academicInfo.creditsEarned ? '済' : '未'})</td>
                              <th className="border border-black p-2 bg-gray-100">JLPT</th>
                              <td className="border border-black p-2">{student.jlptLevel}</td>
                          </tr>
                          <tr>
                              <th className="border border-black p-2 bg-gray-100">アルバイト</th>
                              <td className="border border-black p-2" colSpan={3}>
                                  {student.workInfo.location ? 
                                    `${student.workInfo.location} (${student.workInfo.jobTitle}) - 週${student.workInfo.hoursPerWeek}時間` : 
                                    "なし"
                                  }
                              </td>
                          </tr>
                          <tr>
                              <th className="border border-black p-2 bg-gray-100">進路希望</th>
                              <td className="border border-black p-2" colSpan={3}>
                                  {student.jobHuntingStatus} {student.targetCompany && `(${student.targetCompany})`}
                              </td>
                          </tr>
                      </tbody>
                  </table>

                  <h3 className="font-bold mb-2 font-serif">指導・面談履歴</h3>
                  <div className="border border-black min-h-[200px] p-4 text-sm font-serif mb-4">
                      {student.warningHistory.length > 0 && (
                          <div className="mb-4">
                              <p className="font-bold underline">違反・指導:</p>
                              <ul className="list-disc pl-5">
                                  {student.warningHistory.map(w => <li key={w.id}>{w.date} [{w.level}] {w.reason}</li>)}
                              </ul>
                          </div>
                      )}
                      
                      <p className="font-bold underline">面談記録:</p>
                      {student.counselingRecords.length > 0 ? (
                           <ul className="list-disc pl-5">
                              {student.counselingRecords.map(r => <li key={r.id}>{r.date} ({r.teacherName}): {r.summary}</li>)}
                           </ul>
                      ) : <span className="text-gray-400">記録なし</span>}
                  </div>
                  
                  <div className="flex gap-4 h-32 mt-4">
                       <div className="flex-1 border border-black p-2 text-xs text-gray-500 relative">
                           在留カード(表)
                           {student.zairyuCardFront && <img src={student.zairyuCardFront} className="absolute inset-0 w-full h-full object-contain p-2"/>}
                       </div>
                       <div className="flex-1 border border-black p-2 text-xs text-gray-500 relative">
                           在留カード(裏)
                           {student.zairyuCardBack && <img src={student.zairyuCardBack} className="absolute inset-0 w-full h-full object-contain p-2"/>}
                       </div>
                  </div>

                  <div className="mt-8 text-right font-serif text-sm">
                      <p>作成日: {new Date().toLocaleDateString()}</p>
                      <p>作成者: ______________________ (印)</p>
                  </div>
              </div>
          </div>
      )
  }

  // --- Normal View ---
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col overflow-hidden">
        
        <div className="flex justify-between items-center p-4 border-b bg-gray-50 shrink-0">
          <h2 className="text-lg font-bold text-gray-700">学生詳細情報</h2>
          <div className="flex gap-2">
            <button onClick={() => setReportMode(true)} className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 text-white rounded hover:bg-black transition text-sm">
              <FileText size={16} /> 入管報告書プレビュー
            </button>
            <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg"><X size={20} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
           {/* Top: Photo & Basic */}
           <div className="flex gap-6 mb-6">
                <div className="w-32 h-40 bg-gray-100 rounded overflow-hidden border">
                    {student.photoBase64 ? <img src={student.photoBase64} className="w-full h-full object-cover" style={{transform: `scale(${student.photoTransform?.scale}) translate(${student.photoTransform?.x}px, ${student.photoTransform?.y}px)`}}/> : null}
                </div>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold mb-2">{student.name} <span className="text-sm font-normal text-gray-500">({student.studentId})</span></h1>
                    <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-600">
                        <span>国籍: {student.nationality}</span>
                        <span>ビザ期限: {student.visaExpiry}</span>
                        <span>クラス: {student.className}</span>
                        <span>銀行: {student.bankInfo.bankName || '未登録'}</span>
                    </div>
                    {/* Milestones Chips */}
                    <div className="flex gap-2 mt-4">
                        {student.careerMilestones.jobOffer && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-bold border border-green-200">内定獲得</span>}
                        {student.academicInfo.creditsEarned && <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded font-bold border border-blue-200">単位満了</span>}
                        {student.safetyStatus === '無事' && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-bold">安否OK</span>}
                    </div>
                </div>
           </div>

           <div className="grid grid-cols-2 gap-6">
               {/* 1. Academic Trend */}
               <div className="bg-gray-50 p-4 rounded border">
                   <h3 className="font-bold border-b pb-2 mb-2 flex justify-between">
                       学業推移 
                       <span className={student.attendanceRate < 80 ? 'text-red-500' : 'text-green-500'}>{student.attendanceRate}%</span>
                   </h3>
                   <div className="text-sm space-y-2">
                       <div className="flex justify-between text-gray-500"><span>先月出席率</span><span>{student.attendanceLastMonth}%</span></div>
                       <div className="flex justify-between text-gray-500"><span>GPA</span><span>{student.academicInfo.gpa}</span></div>
                   </div>
               </div>

               {/* 2. Visa Checklist Status */}
               <div className="bg-gray-50 p-4 rounded border">
                   <h3 className="font-bold border-b pb-2 mb-2">ビザ書類進捗</h3>
                   <div className="grid grid-cols-2 gap-2 text-xs">
                       {Object.entries(student.visaChecklist).map(([k, v]) => (
                           <div key={k} className={`flex items-center gap-1 ${v ? 'text-green-600' : 'text-gray-400'}`}>
                               <CheckCircle size={12} className={v ? 'fill-green-100' : ''}/> {k}
                           </div>
                       ))}
                   </div>
               </div>
           </div>

           {/* 3. Warning History */}
           {student.warningHistory.length > 0 && (
               <div className="mt-6 border border-red-200 bg-red-50 p-4 rounded">
                   <h3 className="font-bold text-red-700 mb-2 flex items-center gap-2"><AlertTriangle size={18}/> 指導・違反履歴</h3>
                   <ul className="text-sm space-y-1">
                       {student.warningHistory.map(w => (
                           <li key={w.id} className="flex gap-2">
                               <span className="font-mono text-gray-500">{w.date}</span>
                               <span className="font-bold border px-1 bg-white rounded text-xs">{w.level}</span>
                               <span>{w.reason}</span>
                           </li>
                       ))}
                   </ul>
               </div>
           )}

           {/* 4. Counseling Logs */}
           <div className="mt-6 bg-yellow-50 p-4 rounded border border-yellow-200">
               <h3 className="font-bold text-yellow-800 mb-2">面談記録</h3>
               <div className="space-y-2 max-h-40 overflow-y-auto">
                    {student.counselingRecords.map(r => (
                        <div key={r.id} className="bg-white p-2 rounded text-sm shadow-sm">
                            <div className="text-xs text-gray-400 flex justify-between"><span>{r.date}</span><span>{r.teacherName}</span></div>
                            <div className="mt-1">{r.summary}</div>
                        </div>
                    ))}
               </div>
               {onUpdateStudent && (
                    <div className="mt-2 flex gap-2">
                        <input value={newLogTeacher} onChange={e => setNewLogTeacher(e.target.value)} placeholder="担当者" className="border rounded p-1 text-xs w-24"/>
                        <input value={newLogSummary} onChange={e => setNewLogSummary(e.target.value)} placeholder="記録内容" className="border rounded p-1 text-xs flex-1"/>
                        <button onClick={handleAddLog} className="bg-yellow-500 text-white text-xs px-3 rounded">追加</button>
                    </div>
               )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileModal;

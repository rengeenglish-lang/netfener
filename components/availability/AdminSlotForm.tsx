"use client";
import { useActionState, useState } from "react";
import {
  saveSlotAction,
  type AvailabilityFormState,
} from "@/app/actions/group-availability";
import { DEFAULT_CAPACITY, occupancyStatus, STATUS_LABELS, STATUS_LABELS_EN } from "@/lib/availability";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
export type SlotFormValues = {
  id?: string;
  title: string;
  courseId: string;
  date: string;
  time: string;
  duration: number;
  capacity: number;
  instructorId?: string;
  adminNotes?: string;
  meetingUrl?: string;
  enrollmentOpen: boolean;
  recurringSeriesId?: string;
};
export function AdminSlotForm({
  slot,
  courses,
  teachers,
  actual = 0,
}: {
  slot: SlotFormValues;
  courses: { id: string; title: string }[];
  teachers: { id: string; name: string }[];
  actual?: number;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(
    saveSlotAction.bind(null, slot.id),
    {} as AvailabilityFormState,
  );
  const [capacity, setCapacity] = useState(slot.capacity || DEFAULT_CAPACITY),
    [repeat, setRepeat] = useState(false);
  return (
    <form
      action={action}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="label">
          {L("Ders başlığı", "Lesson title")}
          <input
            name="title"
            required
            maxLength={160}
            defaultValue={slot.title}
            className="auth-input"
          />
        </label>
        <label className="label">
          {L("Ders paketi", "Lesson package")}
          <select
            name="courseId"
            defaultValue={slot.courseId}
            required
            className="auth-input"
          >
            {courses
              .filter((c) => !slot.id || c.id === slot.courseId)
              .map((c) => (
                <option value={c.id} key={c.id}>
                  {c.title}
                </option>
              ))}
          </select>
        </label>
        <label className="label">
          {L("Tarih", "Date")}
          <input
            name="date"
            type="date"
            required
            defaultValue={slot.date}
            className="auth-input"
          />
        </label>
        <label className="label">
          {L("Başlangıç saati (Türkiye)", "Start time (Turkey)")}
          <input
            name="time"
            type="time"
            required
            defaultValue={slot.time}
            className="auth-input"
          />
        </label>
        <label className="label">
          {L("Süre (dakika)", "Length (minutes)")}
          <input
            name="duration"
            type="number"
            min={15}
            max={480}
            required
            defaultValue={slot.duration}
            className="auth-input"
          />
        </label>
        <label className="label">
          {L("Maksimum öğrenci", "Maximum students")}
          <input
            name="capacity"
            type="number"
            min={Math.max(1, actual)}
            max={200}
            required
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="auth-input"
          />
        </label>
        <label className="label">
          {L("Eğitmen", "Teacher")}
          <select
            name="instructorId"
            defaultValue={slot.instructorId || ""}
            className="auth-input"
          >
            <option value="">{L("Henüz atanmadı", "Not assigned yet")}</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          name="enrollmentOpen"
          type="checkbox"
          defaultChecked={slot.enrollmentOpen}
        />{" "}
        {L("Kayıt açık (doluluk otomatik hesaplanır)", "Enrolment open (fill-up is worked out automatically)")}
      </label>
      <p className="text-sm text-slate-600">
        {L("Doluluk her zaman gerçek kayıtlardan hesaplanır:", "Fill-up is always worked out from real enrolments:")}{" "}
        <strong>
          {(locale === "en" ? STATUS_LABELS_EN : STATUS_LABELS)[occupancyStatus(actual, Math.max(1, capacity))]} · {actual} / {capacity}
        </strong>
      </p>
      {!slot.id && (
        <fieldset className="space-y-3">
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={repeat}
              onChange={(e) => setRepeat(e.target.checked)}
            />{" "}
            {L("Her hafta aynı gün ve saatte tekrarla", "Repeat every week on the same day and time")}
          </label>
          {repeat ? (
            <label className="label">
              {L("Toplam hafta (ilk ders dahil)", "Total weeks (first lesson included)")}
              <input
                name="repeatWeeks"
                className="auth-input"
                type="number"
                min={2}
                max={52}
                defaultValue={12}
                required
              />
            </label>
          ) : (
            <input type="hidden" name="repeatWeeks" value={1} />
          )}
          <p className="text-sm text-slate-500">
            {L("Seçilen haftaların dersleri otomatik oluşturulur. Her ders ayrı düzenlenebilir.", "Lessons for the chosen weeks are created automatically. Each one can be edited on its own.")}
          </p>
        </fieldset>
      )}
      {slot.recurringSeriesId && (
        <label className="label">
          {L("Değişiklik kapsamı", "Apply changes to")}
          <select name="scope" className="auth-input">
            <option value="single">{L("Yalnızca bu ders", "This lesson only")}</option>
            <option value="future">{L("Bu ders ve serideki sonraki dersler", "This lesson and the later ones in the series")}</option>
          </select>
        </label>
      )}
      <label className="label">
        {L("Canlı ders bağlantısı (boş bırakırsanız her derse otomatik ayrı bir Jitsi odası açılır; Zoom/Meet bağlantısı da yapıştırabilirsiniz)", "Live lesson link (leave empty and each lesson gets its own Jitsi room automatically; you can also paste a Zoom/Meet link)")}
        <input
          name="meetingUrl"
          type="url"
          placeholder="https://"
          defaultValue={slot.meetingUrl || ""}
          className="auth-input"
        />
      </label>
      <label className="label">
        {L("Yönetici notları", "Admin notes")}
        <textarea
          name="adminNotes"
          maxLength={4000}
          defaultValue={slot.adminNotes || ""}
          rows={4}
          className="auth-input"
        />
      </label>
      {state.error && (
        <p role="alert" className="font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="font-semibold text-emerald-700">
          {state.success}
        </p>
      )}
      <button disabled={pending} className="primary-button">
        {pending
          ? L("Kaydediliyor…", "Saving…")
          : slot.id
            ? L("Değişiklikleri kaydet", "Save changes")
            : L("Ders oluştur", "Create lesson")}
      </button>
    </form>
  );
}

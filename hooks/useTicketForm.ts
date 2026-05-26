'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ticketsService } from '@/services/tickets';
import type { GameType, Ticket, TicketStatus } from '@/types';

export interface TicketFormFields {
  title: string;
  gameType: string;
  gameNumber: string;
  gameDate: string;
  amount: string;
  place: string;
  status: string;
  notes: string;
}

export type TicketFormErrors = Partial<Record<keyof TicketFormFields, string>>;

const EMPTY_FORM: TicketFormFields = {
  title: '',
  gameType: '',
  gameNumber: '',
  gameDate: '',
  amount: '',
  place: '',
  status: 'Pendiente',
  notes: '',
};

function validate(form: TicketFormFields): TicketFormErrors {
  const errors: TicketFormErrors = {};
  if (!form.title.trim()) errors.title = 'El título es requerido';
  if (!form.gameType) errors.gameType = 'Selecciona un tipo de juego';
  if (!form.gameDate) errors.gameDate = 'La fecha del sorteo es requerida';
  if (!form.status) errors.status = 'El estado es requerido';
  if (form.amount && isNaN(parseFloat(form.amount))) errors.amount = 'Debe ser un número válido';
  if (form.amount && parseFloat(form.amount) < 0) errors.amount = 'El valor no puede ser negativo';
  return errors;
}

function ticketToForm(t: Ticket): TicketFormFields {
  return {
    title: t.title,
    gameType: t.gameType,
    gameNumber: t.gameNumber ?? '',
    gameDate: t.gameDate.split('T')[0],
    amount: t.amount != null ? String(t.amount) : '',
    place: t.place ?? '',
    status: t.status,
    notes: t.notes ?? '',
  };
}

// mode='create' → no id needed; mode='edit' → id required to load existing ticket
export function useTicketForm(mode: 'create'): ReturnType<typeof useTicketFormCreate>;
export function useTicketForm(mode: 'edit', id: string): ReturnType<typeof useTicketFormEdit>;
export function useTicketForm(mode: 'create' | 'edit', id?: string) {
  return mode === 'create' ? useTicketFormCreate() : useTicketFormEdit(id!);
}

function useTicketFormCreate() {
  const router = useRouter();
  const [form, setForm] = useState<TicketFormFields>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<TicketFormErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function setField(field: keyof TicketFormFields, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function submit() {
    setServerError('');
    const errors = validate(form);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setSubmitting(true);
    try {
      await ticketsService.create({
        title: form.title.trim(),
        gameType: form.gameType as GameType,
        gameNumber: form.gameNumber || undefined,
        gameDate: new Date(form.gameDate).toISOString(),
        amount: form.amount ? parseFloat(form.amount) : undefined,
        place: form.place || undefined,
        status: form.status as TicketStatus,
        notes: form.notes || undefined,
      });
      router.push('/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Error al crear boleta');
    } finally {
      setSubmitting(false);
    }
  }

  return { form, fieldErrors, serverError, submitting, loading: false, loadError: '', setField, submit };
}

function useTicketFormEdit(id: string) {
  const router = useRouter();
  const [form, setFormState] = useState<TicketFormFields>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<TicketFormErrors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    ticketsService.getById(id)
      .then((res) => setFormState(ticketToForm(res.data)))
      .catch(() => setLoadError('Boleta no encontrada'))
      .finally(() => setLoading(false));
  }, [id]);

  function setField(field: keyof TicketFormFields, value: string) {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function submit() {
    setServerError('');
    const errors = validate(form);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setSubmitting(true);
    try {
      await ticketsService.update(id, {
        title: form.title.trim(),
        gameType: form.gameType as GameType,
        gameNumber: form.gameNumber || undefined,
        gameDate: new Date(form.gameDate).toISOString(),
        amount: form.amount ? parseFloat(form.amount) : undefined,
        place: form.place || undefined,
        status: form.status as TicketStatus,
        notes: form.notes || undefined,
      });
      router.push('/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Error al actualizar');
    } finally {
      setSubmitting(false);
    }
  }

  return { form, fieldErrors, serverError, submitting, loading, loadError, setField, submit };
}

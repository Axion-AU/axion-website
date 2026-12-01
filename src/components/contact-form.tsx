'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { contactSchema, topics, type ContactValues } from '@/lib/contact';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function ContactForm({ topic }: { topic: string }) {
  const [result, setResult] = useState<'sent' | 'error'>();
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', topic, message: '' },
  });

  async function onSubmit(values: ContactValues) {
    setResult(undefined);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        setResult('error');
        return;
      }
      form.reset({ name: '', email: '', topic: values.topic, message: '' });
      setResult('sent');
    } catch {
      setResult('error');
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="contact-fields space-y-5">
        <FormField control={form.control} name="topic" render={({ field }) => (
          <FormItem><FormLabel>Enquiry topic</FormLabel><FormControl>
            <select className="block w-full rounded border px-3 py-2" {...field}>
              {topics.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Name</FormLabel><FormControl>
            <Input autoComplete="name" maxLength={100} required {...field} />
          </FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem><FormLabel>Email address</FormLabel><FormControl>
            <Input type="email" autoComplete="email" maxLength={254} required {...field} />
          </FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="message" render={({ field }) => (
          <FormItem><FormLabel>Message</FormLabel><FormControl>
            <Textarea rows={5} maxLength={5000} required {...field} />
          </FormControl><FormMessage /></FormItem>
        )} />
        <button type="submit" className="action" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Sending…' : 'Send enquiry'}
        </button>
        <p role="status">{result === 'sent' && 'Your enquiry was sent.'}</p>
        {result === 'error' && <p role="alert">Your enquiry could not be sent. Try again or use the email address above.</p>}
      </form>
    </Form>
  );
}

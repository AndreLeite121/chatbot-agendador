CREATE TABLE public.agendamentos (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  usuario_id uuid,
  data_agendada timestamp with time zone NOT NULL,
  status text DEFAULT 'pendente'::text CHECK (status = ANY (ARRAY['pendente'::text, 'confirmado'::text, 'cancelado'::text, 'realizado'::text])),
  CONSTRAINT agendamentos_pkey PRIMARY KEY (id),
  CONSTRAINT agendamentos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id)
);
CREATE TABLE public.chat (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  usuario_id uuid UNIQUE,
  mensagens jsonb DEFAULT '[]'::jsonb,
  ultima_interacao timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  inativo boolean DEFAULT false,
  CONSTRAINT chat_pkey PRIMARY KEY (id),
  CONSTRAINT chat_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id)
);
CREATE TABLE public.usuarios (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  email text NOT NULL UNIQUE,
  bloqueado boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  inatividade boolean DEFAULT false,
  CONSTRAINT usuarios_pkey PRIMARY KEY (id)
);
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user';

DO $$
DECLARE
  owner_user_id uuid;
  owner_email text;
BEGIN
  SELECT id, email
  INTO owner_user_id, owner_email
  FROM auth.users
  WHERE lower(email) = 'marcoolef30@gmail.com'
  LIMIT 1;

  IF owner_user_id IS NOT NULL THEN
    UPDATE public.users
    SET first_name = 'owner',
        last_name = 'futsal',
        email = owner_email,
        role = 'owner'
    WHERE "user" = owner_user_id;

    IF NOT FOUND THEN
      INSERT INTO public.users ("user", first_name, last_name, email, role)
      VALUES (owner_user_id, 'owner', 'futsal', owner_email, 'owner');
    END IF;
  END IF;
END
$$;

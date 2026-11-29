CREATE OR REPLACE FUNCTION public.normalize_product_condition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF lower(btrim(NEW.condition)) = 'very good' THEN
    NEW.condition := 'Excellent';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER normalize_product_condition_before_write
BEFORE INSERT OR UPDATE OF condition ON public.products
FOR EACH ROW EXECUTE FUNCTION public.normalize_product_condition();

COMMENT ON FUNCTION public.normalize_product_condition() IS 'Normalize editorial Very good to Excellent; preserve source originals and other values. Fires only for condition writes, never availability-only updates.';
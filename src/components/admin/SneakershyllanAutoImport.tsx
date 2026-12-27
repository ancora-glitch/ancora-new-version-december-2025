import { useEffect, useState } from "react";
import { Footprints, Loader2, Play, Save } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useImportToProduct, checkProductDuplicate } from "@/hooks/useImportToProduct";
import { buildSneakershyllanImportInput, fetchSneakershyllanProductsInBrowser } from "@/lib/sneakershyllanImport";
import { fromLines, invokeAutoImport, toLines } from "./StadsmissionenAutoImport";

const CONFIG_KEY = "sneakershyllan";
const DEFAULT_BRANDS = "Nike\nJordan\nAdidas\nNew Balance\nVans\nReebok\nPuma\nLevis\nCarhartt\nThe North Face\nChampion";

export function SneakershyllanAutoImport() {
  const queryClient = useQueryClient();
  const importMutation = useImportToProduct();
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<string | null>(null);
  const [brands, setBrands] = useState(DEFAULT_BRANDS);
  const [materials, setMaterials] = useState("");
  const [colors, setColors] = useState("");
  const [targetCount, setTargetCount] = useState(30);

  const { data: config, isLoading: loading, isError } = useQuery({
    queryKey: ["auto-import-config", CONFIG_KEY],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stadsmissionen_auto_import_configs")
        .select("brands, materials, colors, target_count, last_run_status, last_run_summary")
        .eq("config_key", CONFIG_KEY)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!config) return;
    setBrands(toLines(config.brands));
    setMaterials(toLines(config.materials));
    setColors(toLines(config.colors));
    setTargetCount(config.target_count);
  }, [config]);

  const save = async () => {
    const brandList = fromLines(brands);
    if (!brandList.length) throw new Error("Lägg till minst ett märke");
    const { error } = await supabase
      .from("stadsmissionen_auto_import_configs")
      .upsert({
        config_key: CONFIG_KEY,
        brands: brandList,
        materials: fromLines(materials),
        colors: fromLines(colors),
        target_count: Math.min(50, Math.max(1, Math.round(targetCount))),
        active: false,
      }, { onConflict: "config_key" });
    if (error) throw error;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await save();
      toast.success("Sneakershyllans inställningar sparade");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Kunde inte spara inställningarna");
    } finally {
      setSaving(false);
    }
  };

  // Sneakershyllan has no API key and blocks our server, so this browser reads the shop,
  // the backend applies the saved filters and each match is saved as a draft here.
  const handleRun = async () => {
    setRunning(true);
    setRunResult(null);
    try {
      await save();
      const products = await fetchSneakershyllanProductsInBrowser("", fromLines(brands));
      if (!products) throw new Error("Sneakershyllan svarade inte just nu");
      const result = await invokeAutoImport({
        trigger: "manual",
        source: "sneakershyllan",
        products: products.slice(0, 2500).map((product) => ({
          handle: product.handle,
          title: product.title,
          vendor: product.vendor,
          body_html: (product.body_html || "").slice(0, 20000),
          tags: (Array.isArray(product.tags) ? product.tags : []).slice(0, 100),
          variants: (product.variants || []).slice(0, 100).map((variant: any) => ({
            title: variant.title,
            option1: variant.option1,
            option2: variant.option2,
            option3: variant.option3,
            available: !!variant.available,
          })),
          options: (product.options || []).slice(0, 10).map((option: any) => ({ name: option.name, position: option.position })),
          images: (product.images || []).slice(0, 1).map((image: any) => image.src),
        })),
      });
      let imported = 0;
      let failed = 0;
      for (const handle of (result.handles || []) as string[]) {
        try {
          if (await checkProductDuplicate("sneakershyllan", handle, `https://sneakershyllan.se/sv/products/${handle}`)) continue;
          const built = await buildSneakershyllanImportInput(handle);
          if (!built) throw new Error("Details unavailable");
          await importMutation.mutateAsync(built.input);
          imported++;
        } catch (error) {
          console.error("[Sneakershyllan auto-import] item failed", handle, error);
          failed++;
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      const status = failed ? "partial" : imported ? "success" : "no_matches";
      await supabase
        .from("stadsmissionen_auto_import_configs")
        .update({
          last_run_at: new Date().toISOString(),
          last_run_status: status,
          last_run_summary: { status, imported, failed, inspected: result.inspected, duplicates: result.duplicates, filtered: result.filtered },
        })
        .eq("config_key", CONFIG_KEY);
      queryClient.invalidateQueries({ queryKey: ["auto-import-config", CONFIG_KEY] });
      queryClient.invalidateQueries({ queryKey: ["products-all"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      const message = `Sneakershyllan: ${imported} utkast${failed ? `, ${failed} fel` : ""} · ${result.duplicates || 0} fanns redan · ${result.filtered || 0} matchade inte`;
      setRunResult(message);
      (failed ? toast.error : toast.success)(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Hämtningen misslyckades");
    } finally {
      setRunning(false);
    }
  };

  const disabled = loading || running;
  const lastSummary = config?.last_run_summary as { imported?: number } | null | undefined;

  return (
    <section className="p-6 border border-border rounded-sm bg-card space-y-5">
      <div className="flex items-start gap-3">
        <Footprints className="w-5 h-5 text-primary mt-0.5" />
        <div>
          <h2 className="font-display text-lg text-primary">Auto-import Sneakershyllan</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Egna märken, material och färger för Sneakershyllan. Plaggen sparas som drafts i Products och inget publiceras automatiskt.
            Hämtas när du klickar här. Endast vuxenskor i EU-storlek 35–41 hämtas; barnskor sorteras bort. Sneakershyllan anger färg och material i plaggets namn, så filtren söker där.
          </p>
        </div>
      </div>

      {isError && <p className="text-sm text-destructive" role="alert">Kunde inte läsa Sneakershyllans inställningar.</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="auto-sh-brands">Märken</Label>
          <Textarea id="auto-sh-brands" value={brands} onChange={(event) => setBrands(event.target.value)} rows={6} disabled={disabled} />
          <p className="text-xs text-muted-foreground">Ett märke per rad.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="auto-sh-materials">Material</Label>
          <Textarea id="auto-sh-materials" value={materials} onChange={(event) => setMaterials(event.target.value)} rows={6} disabled={disabled} />
          <p className="text-xs text-muted-foreground">Tomt fält = alla material.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="auto-sh-colors">Färger</Label>
          <Textarea id="auto-sh-colors" value={colors} onChange={(event) => setColors(event.target.value)} rows={6} disabled={disabled} />
          <p className="text-xs text-muted-foreground">Tomt fält = alla färger.</p>
        </div>
      </div>

      <div className="space-y-2 md:max-w-sm">
        <Label htmlFor="auto-sh-target">Max plagg per butik och körning</Label>
        <Input id="auto-sh-target" type="number" min={1} max={50} value={targetCount} onChange={(event) => setTargetCount(Number(event.target.value))} disabled={disabled} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={handleSave} disabled={disabled || saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Spara Sneakershyllan
        </Button>
        <Button onClick={handleRun} disabled={disabled || saving || !fromLines(brands).length}>
          {running ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
          {running ? "Hämtar…" : "Hämta från Sneakershyllan nu"}
        </Button>
        {config?.last_run_status && !runResult && (
          <span className="text-xs text-muted-foreground">
            Senast: {config.last_run_status} · {lastSummary?.imported || 0} skapade
          </span>
        )}
        {runResult && <span className="text-xs text-muted-foreground" role="status">{runResult}</span>}
      </div>
    </section>
  );
}

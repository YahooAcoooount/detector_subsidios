import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Page from "../../src/app/transferencias/page";

it("presenta la guía como orientación separada de las inscripciones con fechas", async () => {
  const html = renderToStaticMarkup(await Page());

  expect(html).toContain("no registra inscripciones abiertas ni fechas de convocatoria");
  expect(html).toContain("estado de inscripción no registrado");
  expect(html).toContain("Renta Ciudadana");
  expect(html).toContain("Compensación del IVA");
  expect(html).toContain("Crédito Educativo de Cooprudea (no es subsidio)");
  expect(html).toContain("no aplica automáticamente a todo estudiante");
  expect(html).toContain("aportes sociales obligatorios");
  expect(html).toContain("La postulación no tiene una ventana publicada");
  expect(html).toContain('href="https://cooprudea.coop/creditos/consumo-educativo/"');
  expect(html).toContain('href="https://cooprudea.coop/asociate/"');
  expect(html).toContain("Consultar requisitos de asociación a Cooprudea");
  expect(html).toContain("La disponibilidad actual de recursos no está confirmada");
  expect(html).toContain('href="https://www.finagro.com.co/sites/default/files/2026-12/Circular%20Externa%20No.%20140%20de%202026.pdf"');
  expect(html).toContain('href="https://www.finagro.com.co/sites/default/files/2026-12/Titulo%20Tercero%20Cap%202%20ICR_1.pdf"');
  expect(html).toContain("hasta el 30 de diciembre de 2026, lo que ocurra primero");
  expect(html).toContain("Ver convocatorias con fechas verificadas");
  expect(html).not.toContain("Inscripciones abiertas");
});

it("filtra las fichas por tema y territorio sin mostrar territorios distintos", async () => {
  const html = renderToStaticMarkup(await Page({
    searchParams: Promise.resolve({ tema: "transporte", territorio: "medellin" }),
  }));

  expect(html).toContain("Perfil Estudiante Municipio para el Metro (Medellín)");
  expect(html).toContain("Tiquete Estudiantil para buses (Medellín)");
  expect(html).not.toContain("Subsidio de Transporte Escolar con tarjeta MIO (Cali)");
  expect(html).toContain('value="transporte" selected');
  expect(html).toContain('value="medellin" selected');
});

it("busca por texto y ofrece un estado vacío cuando no hay coincidencias", async () => {
  const matches = renderToStaticMarkup(await Page({
    searchParams: Promise.resolve({ q: "renta joven" }),
  }));
  expect(matches).toContain("Renta Joven");
  expect(matches).not.toContain("Colombia Mayor");

  const empty = renderToStaticMarkup(await Page({
    searchParams: Promise.resolve({ q: "programa inexistente" }),
  }));
  expect(empty).toContain("No hay apoyos para estos filtros");
});

it("encuentra el crédito educativo Cooprudea por UdeA sin clasificarlo como subsidio", async () => {
  const html = renderToStaticMarkup(await Page({
    searchParams: Promise.resolve({ q: "estudiantes de la UdeA", tema: "educacion" }),
  }));

  expect(html).toContain("Crédito Educativo de Cooprudea (no es subsidio)");
  expect(html).toContain("requiere asociarse");
  expect(html).not.toContain("Renta Joven");
});

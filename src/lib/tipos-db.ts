// Generado con los tipos de Supabase (proyecto tandem) y filtrado a lo cc_ con scripts/tipos-cc.mjs. No lo edites a mano.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cc_ajustes_servidor: {
        Row: {
          clave: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          clave: string
          valor: string
        }
        Update: {
          clave?: string
          valor?: string
        }
        Relationships: []
      }
      cc_avisos: {
        Row: {
          clave: string
          creado: string
          cuando: string
          cuerpo: string
          id: string
          titulo: string
          url: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          clave: string
          creado?: string
          cuando: string
          cuerpo?: string
          id?: string
          titulo: string
          url?: string
          usuario_id?: string
        }
        Update: {
          clave?: string
          creado?: string
          cuando?: string
          cuerpo?: string
          id?: string
          titulo?: string
          url?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_avisos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
        ]
      }
      cc_comensales: {
        Row: {
          cantidad: number | null
          comida_id: string
          kcal: number | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number | null
          comida_id: string
          kcal?: number | null
          usuario_id: string
        }
        Update: {
          cantidad?: number | null
          comida_id?: string
          kcal?: number | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_comensales_comida_id_fkey"
            columns: ["comida_id"]
            isOneToOne: false
            referencedRelation: "cc_comidas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comensales_comida_id_fkey"
            columns: ["comida_id"]
            isOneToOne: false
            referencedRelation: "cc_comido"
            referencedColumns: ["comida_id"]
          },
          {
            foreignKeyName: "cc_comensales_comida_id_fkey"
            columns: ["comida_id"]
            isOneToOne: false
            referencedRelation: "cc_sobras"
            referencedColumns: ["comida_id"]
          },
          {
            foreignKeyName: "cc_comensales_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
        ]
      }
      cc_comidas: {
        Row: {
          actualizado: string
          creado: string
          creado_por: string | null
          fecha: string
          hogar_id: string
          id: string
          ingrediente_id: string | null
          momento: Database["public"]["Enums"]["cc_momento"]
          orden: number
          raciones_cocinadas: number | null
          receta_id: string | null
          sobras_de: string | null
          sobras_descartadas: boolean
          texto: string | null
          tipo: Database["public"]["Enums"]["cc_tipo_comida"]
          unidad: string | null
          variante_id: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          creado?: string
          creado_por?: string | null
          fecha: string
          hogar_id?: string
          id?: string
          ingrediente_id?: string | null
          momento: Database["public"]["Enums"]["cc_momento"]
          orden?: number
          raciones_cocinadas?: number | null
          receta_id?: string | null
          sobras_de?: string | null
          sobras_descartadas?: boolean
          texto?: string | null
          tipo: Database["public"]["Enums"]["cc_tipo_comida"]
          unidad?: string | null
          variante_id?: string | null
        }
        Update: {
          actualizado?: string
          creado?: string
          creado_por?: string | null
          fecha?: string
          hogar_id?: string
          id?: string
          ingrediente_id?: string | null
          momento?: Database["public"]["Enums"]["cc_momento"]
          orden?: number
          raciones_cocinadas?: number | null
          receta_id?: string | null
          sobras_de?: string | null
          sobras_descartadas?: boolean
          texto?: string | null
          tipo?: Database["public"]["Enums"]["cc_tipo_comida"]
          unidad?: string | null
          variante_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_comidas_hogar_id_fkey"
            columns: ["hogar_id"]
            isOneToOne: false
            referencedRelation: "cc_hogares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "cc_ingredientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_sobras_de_fkey"
            columns: ["sobras_de"]
            isOneToOne: false
            referencedRelation: "cc_comidas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_sobras_de_fkey"
            columns: ["sobras_de"]
            isOneToOne: false
            referencedRelation: "cc_comido"
            referencedColumns: ["comida_id"]
          },
          {
            foreignKeyName: "cc_comidas_sobras_de_fkey"
            columns: ["sobras_de"]
            isOneToOne: false
            referencedRelation: "cc_sobras"
            referencedColumns: ["comida_id"]
          },
          {
            foreignKeyName: "cc_comidas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes"
            referencedColumns: ["id", "receta_id"]
          },
          {
            foreignKeyName: "cc_comidas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes_macros"
            referencedColumns: ["variante_id", "receta_id"]
          },
        ]
      }
      cc_equivalencias: {
        Row: {
          gramos: number
          ingrediente_id: string
          unidad: string
        }
        ComputedFields: never
        Insert: {
          gramos: number
          ingrediente_id: string
          unidad: string
        }
        Update: {
          gramos?: number
          ingrediente_id?: string
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_equivalencias_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "cc_ingredientes"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_hogares: {
        Row: {
          creado: string
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          creado?: string
          id?: string
          nombre: string
        }
        Update: {
          creado?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      cc_ingredientes: {
        Row: {
          actualizado: string
          azucares: number | null
          basico: boolean
          creado: string
          creado_por: string | null
          densidad: number | null
          envase: string | null
          fibra: number | null
          fuente: Database["public"]["Enums"]["cc_fuente_macros"]
          fuente_detalle: string | null
          grasas: number
          hidratos: number
          id: string
          kcal: number
          nombre: string
          pasillo_id: string | null
          plural: string | null
          proteinas: number
          sal: number | null
          saturadas: number | null
          se_compra: boolean
          tienda_id: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          azucares?: number | null
          basico?: boolean
          creado?: string
          creado_por?: string | null
          densidad?: number | null
          envase?: string | null
          fibra?: number | null
          fuente: Database["public"]["Enums"]["cc_fuente_macros"]
          fuente_detalle?: string | null
          grasas: number
          hidratos: number
          id?: string
          kcal: number
          nombre: string
          pasillo_id?: string | null
          plural?: string | null
          proteinas: number
          sal?: number | null
          saturadas?: number | null
          se_compra?: boolean
          tienda_id?: string | null
        }
        Update: {
          actualizado?: string
          azucares?: number | null
          basico?: boolean
          creado?: string
          creado_por?: string | null
          densidad?: number | null
          envase?: string | null
          fibra?: number | null
          fuente?: Database["public"]["Enums"]["cc_fuente_macros"]
          fuente_detalle?: string | null
          grasas?: number
          hidratos?: number
          id?: string
          kcal?: number
          nombre?: string
          pasillo_id?: string | null
          plural?: string | null
          proteinas?: number
          sal?: number | null
          saturadas?: number | null
          se_compra?: boolean
          tienda_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_ingredientes_pasillo_id_tienda_id_fkey"
            columns: ["pasillo_id", "tienda_id"]
            isOneToOne: false
            referencedRelation: "cc_pasillos"
            referencedColumns: ["id", "tienda_id"]
          },
          {
            foreignKeyName: "cc_ingredientes_tienda_id_fkey"
            columns: ["tienda_id"]
            isOneToOne: false
            referencedRelation: "cc_tiendas"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_lista_items: {
        Row: {
          actualizado: string
          cantidad: number | null
          creado: string
          creado_por: string | null
          id: string
          ingrediente_id: string | null
          lista_id: string
          marcado: boolean
          marcado_en: string | null
          marcado_por: string | null
          nota: string | null
          pasillo_id: string | null
          texto: string
          tienda_id: string | null
          unidad: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          cantidad?: number | null
          creado?: string
          creado_por?: string | null
          id?: string
          ingrediente_id?: string | null
          lista_id: string
          marcado?: boolean
          marcado_en?: string | null
          marcado_por?: string | null
          nota?: string | null
          pasillo_id?: string | null
          texto: string
          tienda_id?: string | null
          unidad?: string | null
        }
        Update: {
          actualizado?: string
          cantidad?: number | null
          creado?: string
          creado_por?: string | null
          id?: string
          ingrediente_id?: string | null
          lista_id?: string
          marcado?: boolean
          marcado_en?: string | null
          marcado_por?: string | null
          nota?: string | null
          pasillo_id?: string | null
          texto?: string
          tienda_id?: string | null
          unidad?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_lista_items_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "cc_ingredientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_lista_items_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "cc_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_lista_items_marcado_por_fkey"
            columns: ["marcado_por"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
          {
            foreignKeyName: "cc_lista_items_pasillo_id_tienda_id_fkey"
            columns: ["pasillo_id", "tienda_id"]
            isOneToOne: false
            referencedRelation: "cc_pasillos"
            referencedColumns: ["id", "tienda_id"]
          },
          {
            foreignKeyName: "cc_lista_items_tienda_id_fkey"
            columns: ["tienda_id"]
            isOneToOne: false
            referencedRelation: "cc_tiendas"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_listas: {
        Row: {
          actualizado: string
          creado: string
          dueno_id: string | null
          hogar_id: string
          id: string
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          creado?: string
          dueno_id?: string | null
          hogar_id?: string
          id?: string
          nombre: string
          orden?: number
        }
        Update: {
          actualizado?: string
          creado?: string
          dueno_id?: string | null
          hogar_id?: string
          id?: string
          nombre?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "cc_listas_dueno_id_fkey"
            columns: ["dueno_id"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
          {
            foreignKeyName: "cc_listas_hogar_id_fkey"
            columns: ["hogar_id"]
            isOneToOne: false
            referencedRelation: "cc_hogares"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_miembros: {
        Row: {
          aviso_vispera: boolean
          creado: string
          hogar_id: string
          nombre: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          aviso_vispera?: boolean
          creado?: string
          hogar_id: string
          nombre: string
          usuario_id: string
        }
        Update: {
          aviso_vispera?: boolean
          creado?: string
          hogar_id?: string
          nombre?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_miembros_hogar_id_fkey"
            columns: ["hogar_id"]
            isOneToOne: false
            referencedRelation: "cc_hogares"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_pasillos: {
        Row: {
          id: string
          nombre: string
          orden: number
          tienda_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          nombre: string
          orden?: number
          tienda_id: string
        }
        Update: {
          id?: string
          nombre?: string
          orden?: number
          tienda_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_pasillos_tienda_id_fkey"
            columns: ["tienda_id"]
            isOneToOne: false
            referencedRelation: "cc_tiendas"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_receta_ingredientes: {
        Row: {
          cantidad: number | null
          clave: string
          cuenta_macros: boolean
          gramos_unidad: number | null
          grupo: string | null
          id: string
          ingrediente_id: string
          nombre: string
          nota: string | null
          opcional: boolean
          orden: number
          plural: string | null
          receta_id: string
          unidad: string | null
          variante_id: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number | null
          clave: string
          cuenta_macros?: boolean
          gramos_unidad?: number | null
          grupo?: string | null
          id?: string
          ingrediente_id: string
          nombre: string
          nota?: string | null
          opcional?: boolean
          orden: number
          plural?: string | null
          receta_id: string
          unidad?: string | null
          variante_id?: string | null
        }
        Update: {
          cantidad?: number | null
          clave?: string
          cuenta_macros?: boolean
          gramos_unidad?: number | null
          grupo?: string | null
          id?: string
          ingrediente_id?: string
          nombre?: string
          nota?: string | null
          opcional?: boolean
          orden?: number
          plural?: string | null
          receta_id?: string
          unidad?: string | null
          variante_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_receta_ingredientes_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "cc_ingredientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_receta_ingredientes_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_receta_ingredientes_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes"
            referencedColumns: ["id", "receta_id"]
          },
          {
            foreignKeyName: "cc_receta_ingredientes_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes_macros"
            referencedColumns: ["variante_id", "receta_id"]
          },
        ]
      }
      cc_receta_notas: {
        Row: {
          etiqueta: Database["public"]["Enums"]["cc_etiqueta_nota"]
          id: string
          orden: number
          receta_id: string
          texto: string
          variante_id: string | null
        }
        ComputedFields: never
        Insert: {
          etiqueta: Database["public"]["Enums"]["cc_etiqueta_nota"]
          id?: string
          orden: number
          receta_id: string
          texto: string
          variante_id?: string | null
        }
        Update: {
          etiqueta?: Database["public"]["Enums"]["cc_etiqueta_nota"]
          id?: string
          orden?: number
          receta_id?: string
          texto?: string
          variante_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_receta_notas_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_receta_notas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes"
            referencedColumns: ["id", "receta_id"]
          },
          {
            foreignKeyName: "cc_receta_notas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes_macros"
            referencedColumns: ["variante_id", "receta_id"]
          },
        ]
      }
      cc_receta_opciones: {
        Row: {
          ingrediente_id: string
          linea_id: string
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          ingrediente_id: string
          linea_id: string
          nombre: string
          orden: number
        }
        Update: {
          ingrediente_id?: string
          linea_id?: string
          nombre?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "cc_receta_opciones_ingrediente_id_fkey"
            columns: ["ingrediente_id"]
            isOneToOne: false
            referencedRelation: "cc_ingredientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_receta_opciones_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: false
            referencedRelation: "cc_receta_ingredientes"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_receta_pasos: {
        Row: {
          consejo: string | null
          consejo_etiqueta: string | null
          fase: Database["public"]["Enums"]["cc_fase"]
          id: string
          orden: number
          receta_id: string
          temporizador: number | null
          texto: string
          variante_id: string | null
        }
        ComputedFields: never
        Insert: {
          consejo?: string | null
          consejo_etiqueta?: string | null
          fase?: Database["public"]["Enums"]["cc_fase"]
          id?: string
          orden: number
          receta_id: string
          temporizador?: number | null
          texto: string
          variante_id?: string | null
        }
        Update: {
          consejo?: string | null
          consejo_etiqueta?: string | null
          fase?: Database["public"]["Enums"]["cc_fase"]
          id?: string
          orden?: number
          receta_id?: string
          temporizador?: number | null
          texto?: string
          variante_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_receta_pasos_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_receta_pasos_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes"
            referencedColumns: ["id", "receta_id"]
          },
          {
            foreignKeyName: "cc_receta_pasos_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes_macros"
            referencedColumns: ["variante_id", "receta_id"]
          },
        ]
      }
      cc_recetas: {
        Row: {
          actualizado: string
          actualizado_por: string | null
          alta: string
          creado: string
          descripcion: string
          etiquetas: string[]
          foto: string | null
          id: string
          porciones: number | null
          rinde: string | null
          rinde_plural: string | null
          slug: string
          tipos: Database["public"]["Enums"]["cc_tipo_plato"][]
          titulo: string
        }
        ComputedFields: never
        Insert: {
          actualizado?: string
          actualizado_por?: string | null
          alta?: string
          creado?: string
          descripcion?: string
          etiquetas?: string[]
          foto?: string | null
          id?: string
          porciones?: number | null
          rinde?: string | null
          rinde_plural?: string | null
          slug: string
          tipos: Database["public"]["Enums"]["cc_tipo_plato"][]
          titulo: string
        }
        Update: {
          actualizado?: string
          actualizado_por?: string | null
          alta?: string
          creado?: string
          descripcion?: string
          etiquetas?: string[]
          foto?: string | null
          id?: string
          porciones?: number | null
          rinde?: string | null
          rinde_plural?: string | null
          slug?: string
          tipos?: Database["public"]["Enums"]["cc_tipo_plato"][]
          titulo?: string
        }
        Relationships: []
      }
      cc_suscripciones: {
        Row: {
          auth: string
          creado: string
          endpoint: string
          p256dh: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          creado?: string
          endpoint: string
          p256dh: string
          usuario_id: string
        }
        Update: {
          auth?: string
          creado?: string
          endpoint?: string
          p256dh?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_suscripciones_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
        ]
      }
      cc_tiendas: {
        Row: {
          id: string
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          nombre: string
          orden?: number
        }
        Update: {
          id?: string
          nombre?: string
          orden?: number
        }
        Relationships: []
      }
      cc_variantes: {
        Row: {
          coccion: number
          dificultad: Database["public"]["Enums"]["cc_dificultad"]
          id: string
          nombre: string | null
          orden: number
          preparacion: number
          raciones: number
          receta_id: string
          reposo: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          coccion?: number
          dificultad: Database["public"]["Enums"]["cc_dificultad"]
          id?: string
          nombre?: string | null
          orden?: number
          preparacion?: number
          raciones: number
          receta_id: string
          reposo?: number
          slug?: string
        }
        Update: {
          coccion?: number
          dificultad?: Database["public"]["Enums"]["cc_dificultad"]
          id?: string
          nombre?: string | null
          orden?: number
          preparacion?: number
          raciones?: number
          receta_id?: string
          reposo?: number
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "cc_variantes_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      cc_comido: {
        Row: {
          comida_id: string | null
          fecha: string | null
          grasas: number | null
          hidratos: number | null
          hogar_id: string | null
          kcal: number | null
          momento: Database["public"]["Enums"]["cc_momento"] | null
          proteinas: number | null
          tipo: Database["public"]["Enums"]["cc_tipo_comida"] | null
          usuario_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cc_comensales_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "cc_miembros"
            referencedColumns: ["usuario_id"]
          },
          {
            foreignKeyName: "cc_comidas_hogar_id_fkey"
            columns: ["hogar_id"]
            isOneToOne: false
            referencedRelation: "cc_hogares"
            referencedColumns: ["id"]
          },
        ]
      }
      cc_sobras: {
        Row: {
          comida_id: string | null
          fecha: string | null
          hogar_id: string | null
          momento: Database["public"]["Enums"]["cc_momento"] | null
          quedan: number | null
          receta_id: string | null
          variante_id: string | null
        }
        ComputedFields: never
        Insert: {
          comida_id?: string | null
          fecha?: string | null
          hogar_id?: string | null
          momento?: Database["public"]["Enums"]["cc_momento"] | null
          quedan?: never
          receta_id?: string | null
          variante_id?: string | null
        }
        Update: {
          comida_id?: string | null
          fecha?: string | null
          hogar_id?: string | null
          momento?: Database["public"]["Enums"]["cc_momento"] | null
          quedan?: never
          receta_id?: string | null
          variante_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cc_comidas_hogar_id_fkey"
            columns: ["hogar_id"]
            isOneToOne: false
            referencedRelation: "cc_hogares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cc_comidas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes"
            referencedColumns: ["id", "receta_id"]
          },
          {
            foreignKeyName: "cc_comidas_variante_id_receta_id_fkey"
            columns: ["variante_id", "receta_id"]
            isOneToOne: false
            referencedRelation: "cc_variantes_macros"
            referencedColumns: ["variante_id", "receta_id"]
          },
        ]
      }
      cc_variantes_macros: {
        Row: {
          azucares: number | null
          fibra: number | null
          grasas: number | null
          hidratos: number | null
          kcal: number | null
          lineas_sin_peso: number | null
          proteinas: number | null
          receta_id: string | null
          sal: number | null
          saturadas: number | null
          variante_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "cc_variantes_receta_id_fkey"
            columns: ["receta_id"]
            isOneToOne: false
            referencedRelation: "cc_recetas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      cc_disparar_avisos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cc_es_miembro: { Args: Record<PropertyKey, never>; Returns: boolean }
      cc_gramos: {
        Args: {
          p_cantidad: number
          p_gramos_unidad?: number
          p_ingrediente: string
          p_unidad: string
        }
        Returns: number
      }
      cc_guardar_receta: { Args: { p: Json }; Returns: string }
      cc_guardar_suscripcion: {
        Args: { p_auth: string; p_endpoint: string; p_p256dh: string }
        Returns: undefined
      }
      cc_ids_variantes: {
        Args: { p_lista: Json; p_receta: string }
        Returns: string[]
      }
      cc_mi_hogar: { Args: Record<PropertyKey, never>; Returns: string }
      cc_preparar_vispera: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cc_receta_json: { Args: { p_slug: string }; Returns: Json }
      cc_recetario: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      cc_dificultad: "facil" | "media" | "dificil"
      cc_etiqueta_nota:
        | "consejo"
        | "variante"
        | "se_conserva"
        | "para_servir"
        | "truco"
      cc_fase: "dia_antes" | "previa" | "preparacion" | "al_servir"
      cc_fuente_macros:
        | "mercadona"
        | "bedca"
        | "usda"
        | "etiqueta"
        | "estimacion"
      cc_momento: "desayuno" | "almuerzo" | "comida" | "merienda" | "cena"
      cc_tipo_comida: "receta" | "sobras" | "alimento" | "fuera" | "texto"
      cc_tipo_plato:
        | "carne"
        | "pescado"
        | "arroz"
        | "pasta"
        | "guisos"
        | "legumbres"
        | "verduras"
        | "sopas-y-cremas"
        | "ensaladas"
        | "masas-y-panes"
        | "pizzas"
        | "salsas"
        | "aperitivos"
        | "postres"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      cc_dificultad: ["facil", "media", "dificil"],
      cc_etiqueta_nota: [
        "consejo",
        "variante",
        "se_conserva",
        "para_servir",
        "truco",
      ],
      cc_fase: ["dia_antes", "previa", "preparacion", "al_servir"],
      cc_fuente_macros: [
        "mercadona",
        "bedca",
        "usda",
        "etiqueta",
        "estimacion",
      ],
      cc_momento: ["desayuno", "almuerzo", "comida", "merienda", "cena"],
      cc_tipo_comida: ["receta", "sobras", "alimento", "fuera", "texto"],
      cc_tipo_plato: [
        "carne",
        "pescado",
        "arroz",
        "pasta",
        "guisos",
        "legumbres",
        "verduras",
        "sopas-y-cremas",
        "ensaladas",
        "masas-y-panes",
        "pizzas",
        "salsas",
        "aperitivos",
        "postres",
      ],
    },
  },
} as const

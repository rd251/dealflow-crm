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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      aktiviteter: {
        Row: {
          ai_oppsummering: Json | null
          aktivitet_kilde: string | null
          beskrivelse: string
          created_at: string
          dato: string
          deltakere: string[] | null
          ekstern_id: string | null
          ekstern_provider: string | null
          eksterne_deltakere: string[]
          id: string
          kontakt_id: string | null
          lead_id: string | null
          moetenotater: string | null
          no_show: boolean
          partner_id: string | null
          prosjekt_id: string | null
          salgsmulighet_id: string | null
          selskap_id: string | null
          slutt_tid: string | null
          start_tid: string | null
          tittel: string | null
          type: Database["public"]["Enums"]["aktivitet_type"]
          updated_at: string
          user_id: string | null
          moete_til_salgsmulighet_kjor: {
            ai_oppsummering: Json | null
            aktivitet_kilde: string | null
            beskrivelse: string
            created_at: string
            dato: string
            deltakere: string[] | null
            ekstern_id: string | null
            ekstern_provider: string | null
            eksterne_deltakere: string[]
            id: string
            kontakt_id: string | null
            lead_id: string | null
            moetenotater: string | null
            no_show: boolean
            partner_id: string | null
            prosjekt_id: string | null
            salgsmulighet_id: string | null
            selskap_id: string | null
            slutt_tid: string | null
            start_tid: string | null
            tittel: string | null
            type: Database["public"]["Enums"]["aktivitet_type"]
            updated_at: string
            user_id: string | null
          } | null
        }
        ComputedFields: "moete_til_salgsmulighet_kjor"
        Insert: {
          ai_oppsummering?: Json | null
          aktivitet_kilde?: string | null
          beskrivelse?: string
          created_at?: string
          dato?: string
          deltakere?: string[] | null
          ekstern_id?: string | null
          ekstern_provider?: string | null
          eksterne_deltakere?: string[]
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          moetenotater?: string | null
          no_show?: boolean
          partner_id?: string | null
          prosjekt_id?: string | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          slutt_tid?: string | null
          start_tid?: string | null
          tittel?: string | null
          type: Database["public"]["Enums"]["aktivitet_type"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ai_oppsummering?: Json | null
          aktivitet_kilde?: string | null
          beskrivelse?: string
          created_at?: string
          dato?: string
          deltakere?: string[] | null
          ekstern_id?: string | null
          ekstern_provider?: string | null
          eksterne_deltakere?: string[]
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          moetenotater?: string | null
          no_show?: boolean
          partner_id?: string | null
          prosjekt_id?: string | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          slutt_tid?: string | null
          start_tid?: string | null
          tittel?: string | null
          type?: Database["public"]["Enums"]["aktivitet_type"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aktiviteter_kontakt_id_fkey"
            columns: ["kontakt_id"]
            isOneToOne: false
            referencedRelation: "kontakter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_prosjekt_id_fkey"
            columns: ["prosjekt_id"]
            isOneToOne: false
            referencedRelation: "prosjekter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: false
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aktiviteter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          value?: string | null
        }
        Update: {
          key?: string
          value?: string | null
        }
        Relationships: []
      }
      crm_changelog: {
        Row: {
          created_at: string
          entity_id: string
          entity_name: string
          entity_type: string
          event_type: string
          field_name: string | null
          id: string
          new_value: string | null
          old_value: string | null
          related_entity_id: string | null
          related_entity_name: string | null
          related_entity_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_name?: string
          entity_type: string
          event_type: string
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          related_entity_id?: string | null
          related_entity_name?: string | null
          related_entity_type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_name?: string
          entity_type?: string
          event_type?: string
          field_name?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          related_entity_id?: string | null
          related_entity_name?: string | null
          related_entity_type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      deleted_items: {
        Row: {
          deleted_at: string
          deleted_by: string | null
          id: string
          record_data: NonNullable<Json>
          record_id: string
          restored_at: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          record_data: NonNullable<Json>
          record_id: string
          restored_at?: string | null
          table_name: string
        }
        Update: {
          deleted_at?: string
          deleted_by?: string | null
          id?: string
          record_data?: NonNullable<Json>
          record_id?: string
          restored_at?: string | null
          table_name?: string
        }
        Relationships: []
      }
      dublett_ignorert: {
        Row: {
          created_at: string
          id: string
          id_a: string
          id_b: string
          ignorert_av: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          id_a: string
          id_b: string
          ignorert_av?: string | null
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          id_a?: string
          id_b?: string
          ignorert_av?: string | null
          type?: string
        }
        Relationships: []
      }
      email_contacts: {
        Row: {
          all_emails: string[]
          created_at: string
          display_name: string
          domain: string
          first_seen_at: string
          id: string
          kontakt_id: string | null
          last_activity_type: string | null
          last_contacted_at: string | null
          lead_id: string | null
          partner_id: string | null
          primary_email: string
          salgsmulighet_id: string | null
          selskap_id: string | null
          total_emails_received: number
          total_emails_sent: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          all_emails?: string[]
          created_at?: string
          display_name?: string
          domain?: string
          first_seen_at?: string
          id?: string
          kontakt_id?: string | null
          last_activity_type?: string | null
          last_contacted_at?: string | null
          lead_id?: string | null
          partner_id?: string | null
          primary_email: string
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          total_emails_received?: number
          total_emails_sent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          all_emails?: string[]
          created_at?: string
          display_name?: string
          domain?: string
          first_seen_at?: string
          id?: string
          kontakt_id?: string | null
          last_activity_type?: string | null
          last_contacted_at?: string | null
          lead_id?: string | null
          partner_id?: string | null
          primary_email?: string
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          total_emails_received?: number
          total_emails_sent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      google_calendar_connections: {
        Row: {
          access_token: string
          calendar_id: string
          created_at: string
          gmail_history_id: string | null
          gmail_last_synced_at: string | null
          gmail_sync_enabled: boolean
          id: string
          last_synced_at: string | null
          refresh_token: string
          sync_token: string | null
          token_expires_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          calendar_id?: string
          created_at?: string
          gmail_history_id?: string | null
          gmail_last_synced_at?: string | null
          gmail_sync_enabled?: boolean
          id?: string
          last_synced_at?: string | null
          refresh_token: string
          sync_token?: string | null
          token_expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          calendar_id?: string
          created_at?: string
          gmail_history_id?: string | null
          gmail_last_synced_at?: string | null
          gmail_sync_enabled?: boolean
          id?: string
          last_synced_at?: string | null
          refresh_token?: string
          sync_token?: string | null
          token_expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investor_tilgang: {
        Row: {
          aktiv: boolean
          created_at: string
          e_post: string
          id: string
          navn: string | null
          opprettet_av: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aktiv?: boolean
          created_at?: string
          e_post: string
          id?: string
          navn?: string | null
          opprettet_av?: string | null
          updated_at?: string
        }
        Update: {
          aktiv?: boolean
          created_at?: string
          e_post?: string
          id?: string
          navn?: string | null
          opprettet_av?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      kontakter: {
        Row: {
          created_at: string
          e_post: string | null
          id: string
          linkedin: string | null
          navn: string
          notater: string | null
          rolle: string | null
          selskap_id: string | null
          telefon: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          e_post?: string | null
          id?: string
          linkedin?: string | null
          navn: string
          notater?: string | null
          rolle?: string | null
          selskap_id?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          e_post?: string | null
          id?: string
          linkedin?: string | null
          navn?: string
          notater?: string | null
          rolle?: string | null
          selskap_id?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kontakter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kontakter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          ansvarlig: string | null
          brreg_data: Json | null
          brreg_hentet: string | null
          brreg_kandidater: Json | null
          brreg_status: string | null
          created_at: string
          e_post: string | null
          eier_id: string | null
          firmanavn: string
          id: string
          kilde: Database["public"]["Enums"]["lead_kilde"] | null
          kontaktperson: string | null
          konvertert_dato: string | null
          neste_oppfolging: string | null
          neste_steg: string | null
          notater: string | null
          opprettet_dato: string | null
          orgnr: string | null
          pinned_notat: string | null
          pinned_notat_av: string | null
          pinned_notat_dato: string | null
          produkt_analysert_at: string | null
          produkt_interesse: string[] | null
          produkt_oppsummering: string | null
          rolle_i_firma: string | null
          senere_til: string | null
          sist_aktivitet: string | null
          status: Database["public"]["Enums"]["lead_status"] | null
          telefon: string | null
          updated_at: string
          use_case: string | null
          velkomst_feil: string | null
          velkomst_sendt_at: string | null
          velkomst_status: string | null
          videresendt_dato: string | null
          videresendt_til_partner_id: string | null
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          brreg_data?: Json | null
          brreg_hentet?: string | null
          brreg_kandidater?: Json | null
          brreg_status?: string | null
          created_at?: string
          e_post?: string | null
          eier_id?: string | null
          firmanavn: string
          id?: string
          kilde?: Database["public"]["Enums"]["lead_kilde"] | null
          kontaktperson?: string | null
          konvertert_dato?: string | null
          neste_oppfolging?: string | null
          neste_steg?: string | null
          notater?: string | null
          opprettet_dato?: string | null
          orgnr?: string | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          produkt_analysert_at?: string | null
          produkt_interesse?: string[] | null
          produkt_oppsummering?: string | null
          rolle_i_firma?: string | null
          senere_til?: string | null
          sist_aktivitet?: string | null
          status?: Database["public"]["Enums"]["lead_status"] | null
          telefon?: string | null
          updated_at?: string
          use_case?: string | null
          velkomst_feil?: string | null
          velkomst_sendt_at?: string | null
          velkomst_status?: string | null
          videresendt_dato?: string | null
          videresendt_til_partner_id?: string | null
        }
        Update: {
          ansvarlig?: string | null
          brreg_data?: Json | null
          brreg_hentet?: string | null
          brreg_kandidater?: Json | null
          brreg_status?: string | null
          created_at?: string
          e_post?: string | null
          eier_id?: string | null
          firmanavn?: string
          id?: string
          kilde?: Database["public"]["Enums"]["lead_kilde"] | null
          kontaktperson?: string | null
          konvertert_dato?: string | null
          neste_oppfolging?: string | null
          neste_steg?: string | null
          notater?: string | null
          opprettet_dato?: string | null
          orgnr?: string | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          produkt_analysert_at?: string | null
          produkt_interesse?: string[] | null
          produkt_oppsummering?: string | null
          rolle_i_firma?: string | null
          senere_til?: string | null
          sist_aktivitet?: string | null
          status?: Database["public"]["Enums"]["lead_status"] | null
          telefon?: string | null
          updated_at?: string
          use_case?: string | null
          velkomst_feil?: string | null
          velkomst_sendt_at?: string | null
          velkomst_status?: string | null
          videresendt_dato?: string | null
          videresendt_til_partner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_videresendt_til_partner_id_fkey"
            columns: ["videresendt_til_partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_capi_events: {
        Row: {
          attempts: number
          claim_token: string | null
          created_at: string
          event_id: string
          event_name: string
          event_time: string
          id: string
          kilde: string
          last_error: string | null
          lead_id: string | null
          lead_opprettet_meta: string | null
          leadgen_id: string
          locked_until: string | null
          meta_lead_event_id: string | null
          meta_respons: Json | null
          milestone_key: string
          miljo: string
          next_attempt_at: string
          salgsmulighet_id: string | null
          sent_at: string | null
          stage_key: string
          status: string
          test_event_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          claim_token?: string | null
          created_at?: string
          event_id: string
          event_name: string
          event_time: string
          id?: string
          kilde: string
          last_error?: string | null
          lead_id?: string | null
          lead_opprettet_meta?: string | null
          leadgen_id: string
          locked_until?: string | null
          meta_lead_event_id?: string | null
          meta_respons?: Json | null
          milestone_key: string
          miljo?: string
          next_attempt_at?: string
          salgsmulighet_id?: string | null
          sent_at?: string | null
          stage_key: string
          status?: string
          test_event_code?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          claim_token?: string | null
          created_at?: string
          event_id?: string
          event_name?: string
          event_time?: string
          id?: string
          kilde?: string
          last_error?: string | null
          lead_id?: string | null
          lead_opprettet_meta?: string | null
          leadgen_id?: string
          locked_until?: string | null
          meta_lead_event_id?: string | null
          meta_respons?: Json | null
          milestone_key?: string
          miljo?: string
          next_attempt_at?: string
          salgsmulighet_id?: string | null
          sent_at?: string | null
          stage_key?: string
          status?: string
          test_event_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_capi_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_capi_events_meta_lead_event_id_fkey"
            columns: ["meta_lead_event_id"]
            isOneToOne: false
            referencedRelation: "meta_lead_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_capi_events_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: false
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_capi_koblinger: {
        Row: {
          created_at: string
          id: string
          kilde_lead_id: string | null
          lead_id: string | null
          lead_opprettet_meta: string | null
          leadgen_id: string
          meta_lead_event_id: string
          metode: string
          salgsmulighet_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kilde_lead_id?: string | null
          lead_id?: string | null
          lead_opprettet_meta?: string | null
          leadgen_id: string
          meta_lead_event_id: string
          metode: string
          salgsmulighet_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kilde_lead_id?: string | null
          lead_id?: string | null
          lead_opprettet_meta?: string | null
          leadgen_id?: string
          meta_lead_event_id?: string
          metode?: string
          salgsmulighet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meta_capi_koblinger_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_capi_koblinger_meta_lead_event_id_fkey"
            columns: ["meta_lead_event_id"]
            isOneToOne: false
            referencedRelation: "meta_lead_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_capi_koblinger_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: true
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_capi_state: {
        Row: {
          aktivert_at: string | null
          aktivert_av: string | null
          id: string
          last_error: string | null
          last_error_at: string | null
          last_error_kind: string | null
          last_run_at: string | null
          last_sent_at: string | null
          pauset: boolean
          produksjon_aktiv: boolean
          test_ok_at: string | null
          test_sist_at: string | null
          test_sist_resultat: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aktivert_at?: string | null
          aktivert_av?: string | null
          id?: string
          last_error?: string | null
          last_error_at?: string | null
          last_error_kind?: string | null
          last_run_at?: string | null
          last_sent_at?: string | null
          pauset?: boolean
          produksjon_aktiv?: boolean
          test_ok_at?: string | null
          test_sist_at?: string | null
          test_sist_resultat?: string | null
          updated_at?: string
        }
        Update: {
          aktivert_at?: string | null
          aktivert_av?: string | null
          id?: string
          last_error?: string | null
          last_error_at?: string | null
          last_error_kind?: string | null
          last_run_at?: string | null
          last_sent_at?: string | null
          pauset?: boolean
          produksjon_aktiv?: boolean
          test_ok_at?: string | null
          test_sist_at?: string | null
          test_sist_resultat?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meta_integration_state: {
        Row: {
          connection_verified: boolean
          id: string
          last_error: string | null
          last_error_at: string | null
          last_event_at: string | null
          last_processed_at: string | null
          last_verify_at: string | null
          updated_at: string
          verified_page_id: string | null
        }
        ComputedFields: never
        Insert: {
          connection_verified?: boolean
          id?: string
          last_error?: string | null
          last_error_at?: string | null
          last_event_at?: string | null
          last_processed_at?: string | null
          last_verify_at?: string | null
          updated_at?: string
          verified_page_id?: string | null
        }
        Update: {
          connection_verified?: boolean
          id?: string
          last_error?: string | null
          last_error_at?: string | null
          last_event_at?: string | null
          last_processed_at?: string | null
          last_verify_at?: string | null
          updated_at?: string
          verified_page_id?: string | null
        }
        Relationships: []
      }
      meta_lead_events: {
        Row: {
          ad_id: string | null
          ad_name: string | null
          adgroup_id: string | null
          attempts: number
          campaign_id: string | null
          campaign_name: string | null
          created_time: string | null
          form_id: string | null
          form_name: string | null
          id: string
          last_error: string | null
          lead_id: string | null
          lead_payload: Json | null
          leadgen_id: string
          locked_until: string | null
          next_attempt_at: string
          page_id: string
          processed_at: string | null
          raw_change: NonNullable<Json>
          received_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          ad_name?: string | null
          adgroup_id?: string | null
          attempts?: number
          campaign_id?: string | null
          campaign_name?: string | null
          created_time?: string | null
          form_id?: string | null
          form_name?: string | null
          id?: string
          last_error?: string | null
          lead_id?: string | null
          lead_payload?: Json | null
          leadgen_id: string
          locked_until?: string | null
          next_attempt_at?: string
          page_id: string
          processed_at?: string | null
          raw_change: NonNullable<Json>
          received_at?: string
          status?: string
        }
        Update: {
          ad_id?: string | null
          ad_name?: string | null
          adgroup_id?: string | null
          attempts?: number
          campaign_id?: string | null
          campaign_name?: string | null
          created_time?: string | null
          form_id?: string | null
          form_name?: string | null
          id?: string
          last_error?: string | null
          lead_id?: string | null
          lead_payload?: Json | null
          leadgen_id?: string
          locked_until?: string | null
          next_attempt_at?: string
          page_id?: string
          processed_at?: string | null
          raw_change?: NonNullable<Json>
          received_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_lead_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      nyhetsbrev: {
        Row: {
          aapnet_antall: number
          brevo_campaign_id: number | null
          brevo_stats: Json | null
          brevo_status: string | null
          brevo_synk_dato: string | null
          emne: string
          id: string
          innhold_html: string | null
          innhold_json: Json | null
          klikk_antall: number
          mottaker_antall: number | null
          opprettet_av: string | null
          opprettet_dato: string
          planlagt_dato: string | null
          preheader: string | null
          sendt_dato: string | null
          status: string
          tittel: string
        }
        ComputedFields: never
        Insert: {
          aapnet_antall?: number
          brevo_campaign_id?: number | null
          brevo_stats?: Json | null
          brevo_status?: string | null
          brevo_synk_dato?: string | null
          emne: string
          id?: string
          innhold_html?: string | null
          innhold_json?: Json | null
          klikk_antall?: number
          mottaker_antall?: number | null
          opprettet_av?: string | null
          opprettet_dato?: string
          planlagt_dato?: string | null
          preheader?: string | null
          sendt_dato?: string | null
          status?: string
          tittel: string
        }
        Update: {
          aapnet_antall?: number
          brevo_campaign_id?: number | null
          brevo_stats?: Json | null
          brevo_status?: string | null
          brevo_synk_dato?: string | null
          emne?: string
          id?: string
          innhold_html?: string | null
          innhold_json?: Json | null
          klikk_antall?: number
          mottaker_antall?: number | null
          opprettet_av?: string | null
          opprettet_dato?: string
          planlagt_dato?: string | null
          preheader?: string | null
          sendt_dato?: string | null
          status?: string
          tittel?: string
        }
        Relationships: []
      }
      nyhetsbrev_avmeldte: {
        Row: {
          created_at: string
          e_post: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          e_post: string
          id?: string
        }
        Update: {
          created_at?: string
          e_post?: string
          id?: string
        }
        Relationships: []
      }
      nyhetsbrev_mottakere: {
        Row: {
          created_at: string
          e_post: string
          firmanavn: string | null
          id: string
          kilde: string | null
          kilde_id: string | null
          nyhetsbrev_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          e_post: string
          firmanavn?: string | null
          id?: string
          kilde?: string | null
          kilde_id?: string | null
          nyhetsbrev_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          e_post?: string
          firmanavn?: string | null
          id?: string
          kilde?: string | null
          kilde_id?: string | null
          nyhetsbrev_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "nyhetsbrev_mottakere_nyhetsbrev_id_fkey"
            columns: ["nyhetsbrev_id"]
            isOneToOne: false
            referencedRelation: "nyhetsbrev"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_svar: {
        Row: {
          created_at: string
          filer: string[]
          firmanavn: string
          id: string
          kontakt_epost: string
          kontakt_navn: string
          prosjekt_id: string | null
          svar: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filer?: string[]
          firmanavn?: string
          id?: string
          kontakt_epost?: string
          kontakt_navn?: string
          prosjekt_id?: string | null
          svar?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          filer?: string[]
          firmanavn?: string
          id?: string
          kontakt_epost?: string
          kontakt_navn?: string
          prosjekt_id?: string | null
          svar?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_svar_prosjekt_id_fkey"
            columns: ["prosjekt_id"]
            isOneToOne: false
            referencedRelation: "prosjekter"
            referencedColumns: ["id"]
          },
        ]
      }
      oppgaver: {
        Row: {
          ansvarlig: string | null
          created_at: string
          frist: string | null
          frist_tid: string | null
          google_event_id: string | null
          id: string
          kontakt_id: string | null
          lead_id: string | null
          notater: string | null
          oppgave: string
          paaminnelse: boolean | null
          prioritet: Database["public"]["Enums"]["prioritet"] | null
          salgsmulighet_id: string | null
          selskap_id: string | null
          status: Database["public"]["Enums"]["oppgave_status"] | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          created_at?: string
          frist?: string | null
          frist_tid?: string | null
          google_event_id?: string | null
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          notater?: string | null
          oppgave: string
          paaminnelse?: boolean | null
          prioritet?: Database["public"]["Enums"]["prioritet"] | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          status?: Database["public"]["Enums"]["oppgave_status"] | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ansvarlig?: string | null
          created_at?: string
          frist?: string | null
          frist_tid?: string | null
          google_event_id?: string | null
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          notater?: string | null
          oppgave?: string
          paaminnelse?: boolean | null
          prioritet?: Database["public"]["Enums"]["prioritet"] | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          status?: Database["public"]["Enums"]["oppgave_status"] | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "oppgaver_kontakt_id_fkey"
            columns: ["kontakt_id"]
            isOneToOne: false
            referencedRelation: "kontakter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oppgaver_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oppgaver_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: false
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oppgaver_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oppgaver_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_fakturaer: {
        Row: {
          belop_eks_mva: number
          created_at: string
          fakturadato: string
          fakturamottaker: string | null
          fakturanr: string
          id: string
          inntektstype: string
          kilde: string
          korrigerer_fakturanr: string | null
          korrigerer_type: string | null
          minutter: number | null
          opprettet_av: string | null
          partner_id: string
          periode: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          belop_eks_mva: number
          created_at?: string
          fakturadato: string
          fakturamottaker?: string | null
          fakturanr: string
          id?: string
          inntektstype: string
          kilde?: string
          korrigerer_fakturanr?: string | null
          korrigerer_type?: string | null
          minutter?: number | null
          opprettet_av?: string | null
          partner_id: string
          periode?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          belop_eks_mva?: number
          created_at?: string
          fakturadato?: string
          fakturamottaker?: string | null
          fakturanr?: string
          id?: string
          inntektstype?: string
          kilde?: string
          korrigerer_fakturanr?: string | null
          korrigerer_type?: string | null
          minutter?: number | null
          opprettet_av?: string | null
          partner_id?: string
          periode?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_fakturaer_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_mrr_revisjoner: {
        Row: {
          created_at: string
          fakturanr: string | null
          grunnlag: string
          id: string
          maaned: string
          opprettet_av: string | null
          partner_arr: number
          partner_id: string
          partner_mrr: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fakturanr?: string | null
          grunnlag?: string
          id?: string
          maaned: string
          opprettet_av?: string | null
          partner_arr: number
          partner_id: string
          partner_mrr: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          fakturanr?: string | null
          grunnlag?: string
          id?: string
          maaned?: string
          opprettet_av?: string | null
          partner_arr?: number
          partner_id?: string
          partner_mrr?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_mrr_revisjoner_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_pakker: {
        Row: {
          aktiv: boolean
          beskrivelse: string | null
          created_at: string
          ekstra_min_pris: number
          id: string
          inkluderte_minutter: number
          navn: string
          partner_id: string
          sortering: number
          updated_at: string
          utsalgspris_sluttkunde: number
        }
        ComputedFields: never
        Insert: {
          aktiv?: boolean
          beskrivelse?: string | null
          created_at?: string
          ekstra_min_pris?: number
          id?: string
          inkluderte_minutter?: number
          navn: string
          partner_id: string
          sortering?: number
          updated_at?: string
          utsalgspris_sluttkunde?: number
        }
        Update: {
          aktiv?: boolean
          beskrivelse?: string | null
          created_at?: string
          ekstra_min_pris?: number
          id?: string
          inkluderte_minutter?: number
          navn?: string
          partner_id?: string
          sortering?: number
          updated_at?: string
          utsalgspris_sluttkunde?: number
        }
        Relationships: [
          {
            foreignKeyName: "partner_pakker_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_prismodell: {
        Row: {
          created_at: string
          id: string
          kostpris_per_minutt: number
          max_kunder: number | null
          min_kunder: number
          partner_id: string
          sortering: number
          trinn_navn: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kostpris_per_minutt: number
          max_kunder?: number | null
          min_kunder: number
          partner_id: string
          sortering?: number
          trinn_navn: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kostpris_per_minutt?: number
          max_kunder?: number | null
          min_kunder?: number
          partner_id?: string
          sortering?: number
          trinn_navn?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_prismodell_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      partnere: {
        Row: {
          ansvarlig: string | null
          created_at: string
          e_post: string | null
          eier_id: string | null
          id: string
          kontaktperson: string | null
          notater: string | null
          opprettet_dato: string | null
          partnernavn: string
          partnerstatus: Database["public"]["Enums"]["partnerstatus"] | null
          partnertype: Database["public"]["Enums"]["partnertype"] | null
          pipeline_status:
            | Database["public"]["Enums"]["partner_pipeline_status"]
            | null
          provisjonsprosent: number | null
          provisjonstype: Database["public"]["Enums"]["provisjonstype"] | null
          selskap_id: string | null
          sist_aktivitet: string | null
          telefon: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          created_at?: string
          e_post?: string | null
          eier_id?: string | null
          id?: string
          kontaktperson?: string | null
          notater?: string | null
          opprettet_dato?: string | null
          partnernavn: string
          partnerstatus?: Database["public"]["Enums"]["partnerstatus"] | null
          partnertype?: Database["public"]["Enums"]["partnertype"] | null
          pipeline_status?:
            | Database["public"]["Enums"]["partner_pipeline_status"]
            | null
          provisjonsprosent?: number | null
          provisjonstype?: Database["public"]["Enums"]["provisjonstype"] | null
          selskap_id?: string | null
          sist_aktivitet?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Update: {
          ansvarlig?: string | null
          created_at?: string
          e_post?: string | null
          eier_id?: string | null
          id?: string
          kontaktperson?: string | null
          notater?: string | null
          opprettet_dato?: string | null
          partnernavn?: string
          partnerstatus?: Database["public"]["Enums"]["partnerstatus"] | null
          partnertype?: Database["public"]["Enums"]["partnertype"] | null
          pipeline_status?:
            | Database["public"]["Enums"]["partner_pipeline_status"]
            | null
          provisjonsprosent?: number | null
          provisjonstype?: Database["public"]["Enums"]["provisjonstype"] | null
          selskap_id?: string | null
          sist_aktivitet?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partnere_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partnere_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          daglig_epost_aktiv: boolean
          display_name: string
          email: string
          id: string
          nudge_aktiv: boolean
          nudge_dager: number
          signatur_navn: string | null
          signatur_selskap: string | null
          signatur_tittel: string | null
          ukesagenda_aktiv: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          daglig_epost_aktiv?: boolean
          display_name?: string
          email?: string
          id?: string
          nudge_aktiv?: boolean
          nudge_dager?: number
          signatur_navn?: string | null
          signatur_selskap?: string | null
          signatur_tittel?: string | null
          ukesagenda_aktiv?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          daglig_epost_aktiv?: boolean
          display_name?: string
          email?: string
          id?: string
          nudge_aktiv?: boolean
          nudge_dager?: number
          signatur_navn?: string | null
          signatur_selskap?: string | null
          signatur_tittel?: string | null
          ukesagenda_aktiv?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prosjekt_timer: {
        Row: {
          beskrivelse: string
          created_at: string
          dato: string
          fakturert: boolean
          fakturert_dato: string | null
          id: string
          opprettet_av: string | null
          prosjekt_id: string | null
          selskap_id: string | null
          timepris: number
          timer: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          beskrivelse?: string
          created_at?: string
          dato?: string
          fakturert?: boolean
          fakturert_dato?: string | null
          id?: string
          opprettet_av?: string | null
          prosjekt_id?: string | null
          selskap_id?: string | null
          timepris?: number
          timer?: number
          type?: string
          updated_at?: string
        }
        Update: {
          beskrivelse?: string
          created_at?: string
          dato?: string
          fakturert?: boolean
          fakturert_dato?: string | null
          id?: string
          opprettet_av?: string | null
          prosjekt_id?: string | null
          selskap_id?: string | null
          timepris?: number
          timer?: number
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prosjekt_timer_prosjekt_id_fkey"
            columns: ["prosjekt_id"]
            isOneToOne: false
            referencedRelation: "prosjekter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prosjekt_timer_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prosjekt_timer_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      prosjekter: {
        Row: {
          ansvarlig: string | null
          created_at: string
          forventet_go_live: string | null
          go_live_dato: string | null
          id: string
          integrasjon: Database["public"]["Enums"]["integrasjon"] | null
          notater: string | null
          notater_ansvarlig: string | null
          onboarding_steg: NonNullable<Json>
          onboarding_type: string
          oppstart_betalt: boolean | null
          oppstart_faktura_dato: string | null
          oppstart_fakturert: boolean | null
          oppstartskostnad: number | null
          pinned_notat: string | null
          pinned_notat_av: string | null
          pinned_notat_dato: string | null
          prosjektnavn: string
          salgsmulighet_id: string | null
          selskap_id: string | null
          startdato: string | null
          status: Database["public"]["Enums"]["prosjekt_status"] | null
          timepris: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          created_at?: string
          forventet_go_live?: string | null
          go_live_dato?: string | null
          id?: string
          integrasjon?: Database["public"]["Enums"]["integrasjon"] | null
          notater?: string | null
          notater_ansvarlig?: string | null
          onboarding_steg?: NonNullable<Json>
          onboarding_type?: string
          oppstart_betalt?: boolean | null
          oppstart_faktura_dato?: string | null
          oppstart_fakturert?: boolean | null
          oppstartskostnad?: number | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          prosjektnavn: string
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          startdato?: string | null
          status?: Database["public"]["Enums"]["prosjekt_status"] | null
          timepris?: number
          updated_at?: string
        }
        Update: {
          ansvarlig?: string | null
          created_at?: string
          forventet_go_live?: string | null
          go_live_dato?: string | null
          id?: string
          integrasjon?: Database["public"]["Enums"]["integrasjon"] | null
          notater?: string | null
          notater_ansvarlig?: string | null
          onboarding_steg?: NonNullable<Json>
          onboarding_type?: string
          oppstart_betalt?: boolean | null
          oppstart_faktura_dato?: string | null
          oppstart_fakturert?: boolean | null
          oppstartskostnad?: number | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          prosjektnavn?: string
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          startdato?: string | null
          status?: Database["public"]["Enums"]["prosjekt_status"] | null
          timepris?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prosjekter_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: false
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prosjekter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prosjekter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
      ringeliste: {
        Row: {
          ansvarlig: string | null
          created_at: string
          e_post: string | null
          id: string
          kanal: string
          kilde_segment: string
          kontakt_id: string | null
          navn: string
          notater: string | null
          partner_id: string | null
          partnertype_segment: string
          prioritet: string | null
          ringeliste_id: string | null
          rolle: string | null
          salgsmulighet_id: string | null
          segment: string
          selskap: string | null
          selskap_id: string | null
          sist_kontaktet: string | null
          status: string | null
          telefon: string | null
          underkilde: string
          updated_at: string
          user_id: string | null
          utfall: string | null
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          created_at?: string
          e_post?: string | null
          id?: string
          kanal?: string
          kilde_segment?: string
          kontakt_id?: string | null
          navn: string
          notater?: string | null
          partner_id?: string | null
          partnertype_segment?: string
          prioritet?: string | null
          ringeliste_id?: string | null
          rolle?: string | null
          salgsmulighet_id?: string | null
          segment?: string
          selskap?: string | null
          selskap_id?: string | null
          sist_kontaktet?: string | null
          status?: string | null
          telefon?: string | null
          underkilde?: string
          updated_at?: string
          user_id?: string | null
          utfall?: string | null
        }
        Update: {
          ansvarlig?: string | null
          created_at?: string
          e_post?: string | null
          id?: string
          kanal?: string
          kilde_segment?: string
          kontakt_id?: string | null
          navn?: string
          notater?: string | null
          partner_id?: string | null
          partnertype_segment?: string
          prioritet?: string | null
          ringeliste_id?: string | null
          rolle?: string | null
          salgsmulighet_id?: string | null
          segment?: string
          selskap?: string | null
          selskap_id?: string | null
          sist_kontaktet?: string | null
          status?: string | null
          telefon?: string | null
          underkilde?: string
          updated_at?: string
          user_id?: string | null
          utfall?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ringeliste_ringeliste_id_fkey"
            columns: ["ringeliste_id"]
            isOneToOne: false
            referencedRelation: "ringelister"
            referencedColumns: ["id"]
          },
        ]
      }
      ringelister: {
        Row: {
          ansvarlig: string | null
          created_at: string
          id: string
          kanal: string
          kilde_segment: string
          navn: string
          notater: string | null
          partnertype_segment: string
          segment: string
          underkilde: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ansvarlig?: string | null
          created_at?: string
          id?: string
          kanal?: string
          kilde_segment?: string
          navn: string
          notater?: string | null
          partnertype_segment?: string
          segment?: string
          underkilde?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ansvarlig?: string | null
          created_at?: string
          id?: string
          kanal?: string
          kilde_segment?: string
          navn?: string
          notater?: string | null
          partnertype_segment?: string
          segment?: string
          underkilde?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      salgsmuligheter: {
        Row: {
          ai_recap: Json | null
          ansvarlig: string | null
          created_at: string
          dealbuilder_dokument_id: string | null
          e_post: string | null
          eier_id: string | null
          forventet_lukkedato: string | null
          forventet_mrr: number | null
          id: string
          kilde: Database["public"]["Enums"]["kilde"] | null
          kilde_lead_id: string | null
          kontakt_id: string | null
          kontaktperson: string | null
          kontrakt_signert_dato: string | null
          kontrakt_startdato: string | null
          kontrakt_status: string
          kontraktslengde_mnd: number | null
          navn: string
          neste_steg: string | null
          netto_inntekt: number | null
          notater: string | null
          opprettet_dato: string | null
          oppstartskostnad: number | null
          partner_id: string | null
          partner_kostnad: number | null
          partner_provisjon: number | null
          pinned_notat: string | null
          pinned_notat_av: string | null
          pinned_notat_dato: string | null
          rolle_i_firma: string | null
          sannsynlighet: number | null
          selskap_id: string | null
          sist_aktivitet: string | null
          sla: number | null
          status: Database["public"]["Enums"]["salgsmulighet_status"] | null
          tapsaarsak: Database["public"]["Enums"]["tapsaarsak"] | null
          tapt_dato: string | null
          telefon: string | null
          updated_at: string
          use_case: string | null
          valgt_pakke: string
          valgte_pakker: NonNullable<Json>
          videresendt_dato: string | null
          videresendt_til_partner_id: string | null
          vunnet_dato: string | null
          meta_capi_sm_kobling: {
            created_at: string
            id: string
            kilde_lead_id: string | null
            lead_id: string | null
            lead_opprettet_meta: string | null
            leadgen_id: string
            meta_lead_event_id: string
            metode: string
            salgsmulighet_id: string | null
          } | null
        }
        ComputedFields: "meta_capi_sm_kobling"
        Insert: {
          ai_recap?: Json | null
          ansvarlig?: string | null
          created_at?: string
          dealbuilder_dokument_id?: string | null
          e_post?: string | null
          eier_id?: string | null
          forventet_lukkedato?: string | null
          forventet_mrr?: number | null
          id?: string
          kilde?: Database["public"]["Enums"]["kilde"] | null
          kilde_lead_id?: string | null
          kontakt_id?: string | null
          kontaktperson?: string | null
          kontrakt_signert_dato?: string | null
          kontrakt_startdato?: string | null
          kontrakt_status?: string
          kontraktslengde_mnd?: number | null
          navn: string
          neste_steg?: string | null
          netto_inntekt?: number | null
          notater?: string | null
          opprettet_dato?: string | null
          oppstartskostnad?: number | null
          partner_id?: string | null
          partner_kostnad?: number | null
          partner_provisjon?: number | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          rolle_i_firma?: string | null
          sannsynlighet?: number | null
          selskap_id?: string | null
          sist_aktivitet?: string | null
          sla?: number | null
          status?: Database["public"]["Enums"]["salgsmulighet_status"] | null
          tapsaarsak?: Database["public"]["Enums"]["tapsaarsak"] | null
          tapt_dato?: string | null
          telefon?: string | null
          updated_at?: string
          use_case?: string | null
          valgt_pakke?: string
          valgte_pakker?: NonNullable<Json>
          videresendt_dato?: string | null
          videresendt_til_partner_id?: string | null
          vunnet_dato?: string | null
        }
        Update: {
          ai_recap?: Json | null
          ansvarlig?: string | null
          created_at?: string
          dealbuilder_dokument_id?: string | null
          e_post?: string | null
          eier_id?: string | null
          forventet_lukkedato?: string | null
          forventet_mrr?: number | null
          id?: string
          kilde?: Database["public"]["Enums"]["kilde"] | null
          kilde_lead_id?: string | null
          kontakt_id?: string | null
          kontaktperson?: string | null
          kontrakt_signert_dato?: string | null
          kontrakt_startdato?: string | null
          kontrakt_status?: string
          kontraktslengde_mnd?: number | null
          navn?: string
          neste_steg?: string | null
          netto_inntekt?: number | null
          notater?: string | null
          opprettet_dato?: string | null
          oppstartskostnad?: number | null
          partner_id?: string | null
          partner_kostnad?: number | null
          partner_provisjon?: number | null
          pinned_notat?: string | null
          pinned_notat_av?: string | null
          pinned_notat_dato?: string | null
          rolle_i_firma?: string | null
          sannsynlighet?: number | null
          selskap_id?: string | null
          sist_aktivitet?: string | null
          sla?: number | null
          status?: Database["public"]["Enums"]["salgsmulighet_status"] | null
          tapsaarsak?: Database["public"]["Enums"]["tapsaarsak"] | null
          tapt_dato?: string | null
          telefon?: string | null
          updated_at?: string
          use_case?: string | null
          valgt_pakke?: string
          valgte_pakker?: NonNullable<Json>
          videresendt_dato?: string | null
          videresendt_til_partner_id?: string | null
          vunnet_dato?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "salgsmuligheter_kilde_lead_id_fkey"
            columns: ["kilde_lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salgsmuligheter_kontakt_id_fkey"
            columns: ["kontakt_id"]
            isOneToOne: false
            referencedRelation: "kontakter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salgsmuligheter_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salgsmuligheter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salgsmuligheter_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salgsmuligheter_videresendt_til_partner_id_fkey"
            columns: ["videresendt_til_partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
        ]
      }
      selskap_dokumenter: {
        Row: {
          ai_uttrekk: Json | null
          ai_uttrukket_dato: string | null
          created_at: string
          dealbuilder_dokument_id: string | null
          fil_navn: string
          fil_sti: string
          fil_type: string
          id: string
          kilde: string | null
          opplastet_av: string
          opplastet_av_user_id: string | null
          opprettet_dato: string | null
          salgsmulighet_id: string | null
          selskap_id: string
          status: string | null
          tittel: string | null
        }
        ComputedFields: never
        Insert: {
          ai_uttrekk?: Json | null
          ai_uttrukket_dato?: string | null
          created_at?: string
          dealbuilder_dokument_id?: string | null
          fil_navn: string
          fil_sti: string
          fil_type?: string
          id?: string
          kilde?: string | null
          opplastet_av?: string
          opplastet_av_user_id?: string | null
          opprettet_dato?: string | null
          salgsmulighet_id?: string | null
          selskap_id: string
          status?: string | null
          tittel?: string | null
        }
        Update: {
          ai_uttrekk?: Json | null
          ai_uttrukket_dato?: string | null
          created_at?: string
          dealbuilder_dokument_id?: string | null
          fil_navn?: string
          fil_sti?: string
          fil_type?: string
          id?: string
          kilde?: string | null
          opplastet_av?: string
          opplastet_av_user_id?: string | null
          opprettet_dato?: string | null
          salgsmulighet_id?: string | null
          selskap_id?: string
          status?: string | null
          tittel?: string | null
        }
        Relationships: []
      }
      selskap_innsikt: {
        Row: {
          beskrivelse: string | null
          bransje: string | null
          created_at: string
          domene: string
          estimert_ansatte: string | null
          estimert_omsetning: string | null
          firmaadresse: string | null
          firmanavn: string
          id: string
          kilde_data: Json | null
          orgnr: string | null
          postadresse: string | null
          stoerrelse: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          beskrivelse?: string | null
          bransje?: string | null
          created_at?: string
          domene?: string
          estimert_ansatte?: string | null
          estimert_omsetning?: string | null
          firmaadresse?: string | null
          firmanavn?: string
          id?: string
          kilde_data?: Json | null
          orgnr?: string | null
          postadresse?: string | null
          stoerrelse?: string | null
          updated_at?: string
        }
        Update: {
          beskrivelse?: string | null
          bransje?: string | null
          created_at?: string
          domene?: string
          estimert_ansatte?: string | null
          estimert_omsetning?: string | null
          firmaadresse?: string | null
          firmanavn?: string
          id?: string
          kilde_data?: Json | null
          orgnr?: string | null
          postadresse?: string | null
          stoerrelse?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      selskaper: {
        Row: {
          arr: number | null
          bransje: string | null
          brreg_data: Json | null
          brreg_hentet: string | null
          brreg_kandidater: Json | null
          brreg_status: string | null
          created_at: string
          domene: string
          e_post: string | null
          eier_id: string | null
          firmaadresse: string
          firmanavn: string
          go_live_dato: string | null
          id: string
          kanselleringsaarsak:
            | Database["public"]["Enums"]["kanselleringsaarsak"]
            | null
          kanselleringsnotat: string | null
          kansellert_dato: string | null
          kilde: Database["public"]["Enums"]["kilde"] | null
          kundeansvarlig: string | null
          kundestatus: Database["public"]["Enums"]["kundestatus"]
          kundetilstand: Database["public"]["Enums"]["kundetilstand"] | null
          live_status: boolean | null
          lukkedato: string | null
          mrr: number | null
          neste_steg: string | null
          notater: string | null
          onboarding_status:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          oppstartskostnad: number | null
          orgnr: string
          partner_arr: number
          partner_id: string | null
          partner_mrr: number
          partner_mrr_kilde: string | null
          partner_pakke_id: string | null
          postadresse: string
          sist_aktivitet: string | null
          telefon: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arr?: number | null
          bransje?: string | null
          brreg_data?: Json | null
          brreg_hentet?: string | null
          brreg_kandidater?: Json | null
          brreg_status?: string | null
          created_at?: string
          domene?: string
          e_post?: string | null
          eier_id?: string | null
          firmaadresse?: string
          firmanavn: string
          go_live_dato?: string | null
          id?: string
          kanselleringsaarsak?:
            | Database["public"]["Enums"]["kanselleringsaarsak"]
            | null
          kanselleringsnotat?: string | null
          kansellert_dato?: string | null
          kilde?: Database["public"]["Enums"]["kilde"] | null
          kundeansvarlig?: string | null
          kundestatus?: Database["public"]["Enums"]["kundestatus"]
          kundetilstand?: Database["public"]["Enums"]["kundetilstand"] | null
          live_status?: boolean | null
          lukkedato?: string | null
          mrr?: number | null
          neste_steg?: string | null
          notater?: string | null
          onboarding_status?:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          oppstartskostnad?: number | null
          orgnr?: string
          partner_arr?: number
          partner_id?: string | null
          partner_mrr?: number
          partner_mrr_kilde?: string | null
          partner_pakke_id?: string | null
          postadresse?: string
          sist_aktivitet?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Update: {
          arr?: number | null
          bransje?: string | null
          brreg_data?: Json | null
          brreg_hentet?: string | null
          brreg_kandidater?: Json | null
          brreg_status?: string | null
          created_at?: string
          domene?: string
          e_post?: string | null
          eier_id?: string | null
          firmaadresse?: string
          firmanavn?: string
          go_live_dato?: string | null
          id?: string
          kanselleringsaarsak?:
            | Database["public"]["Enums"]["kanselleringsaarsak"]
            | null
          kanselleringsnotat?: string | null
          kansellert_dato?: string | null
          kilde?: Database["public"]["Enums"]["kilde"] | null
          kundeansvarlig?: string | null
          kundestatus?: Database["public"]["Enums"]["kundestatus"]
          kundetilstand?: Database["public"]["Enums"]["kundetilstand"] | null
          live_status?: boolean | null
          lukkedato?: string | null
          mrr?: number | null
          neste_steg?: string | null
          notater?: string | null
          onboarding_status?:
            | Database["public"]["Enums"]["onboarding_status"]
            | null
          oppstartskostnad?: number | null
          orgnr?: string
          partner_arr?: number
          partner_id?: string | null
          partner_mrr?: number
          partner_mrr_kilde?: string | null
          partner_pakke_id?: string | null
          postadresse?: string
          sist_aktivitet?: string | null
          telefon?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_selskaper_partner"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partnere"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "selskaper_partner_pakke_id_fkey"
            columns: ["partner_pakke_id"]
            isOneToOne: false
            referencedRelation: "partner_pakker"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      varsler: {
        Row: {
          beskrivelse: string
          created_at: string
          fra_user_id: string | null
          id: string
          lenke: string | null
          lest: boolean
          oppgave_id: string | null
          tittel: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          beskrivelse?: string
          created_at?: string
          fra_user_id?: string | null
          id?: string
          lenke?: string | null
          lest?: boolean
          oppgave_id?: string | null
          tittel: string
          type?: string
          user_id: string
        }
        Update: {
          beskrivelse?: string
          created_at?: string
          fra_user_id?: string | null
          id?: string
          lenke?: string | null
          lest?: boolean
          oppgave_id?: string | null
          tittel?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "varsler_oppgave_id_fkey"
            columns: ["oppgave_id"]
            isOneToOne: false
            referencedRelation: "oppgaver"
            referencedColumns: ["id"]
          },
        ]
      }
      venter_pa_svar: {
        Row: {
          ai_begrunnelse: string | null
          aktivitet_id: string | null
          created_at: string
          e_post: string | null
          emne: string | null
          id: string
          kontakt_id: string | null
          lead_id: string | null
          salgsmulighet_id: string | null
          selskap_id: string | null
          sendt_dato: string
          status: string
          thread_id: string
          updated_at: string
          user_id: string
          varslet_at: string | null
        }
        ComputedFields: never
        Insert: {
          ai_begrunnelse?: string | null
          aktivitet_id?: string | null
          created_at?: string
          e_post?: string | null
          emne?: string | null
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          sendt_dato?: string
          status?: string
          thread_id: string
          updated_at?: string
          user_id: string
          varslet_at?: string | null
        }
        Update: {
          ai_begrunnelse?: string | null
          aktivitet_id?: string | null
          created_at?: string
          e_post?: string | null
          emne?: string | null
          id?: string
          kontakt_id?: string | null
          lead_id?: string | null
          salgsmulighet_id?: string | null
          selskap_id?: string | null
          sendt_dato?: string
          status?: string
          thread_id?: string
          updated_at?: string
          user_id?: string
          varslet_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venter_pa_svar_aktivitet_id_fkey"
            columns: ["aktivitet_id"]
            isOneToOne: false
            referencedRelation: "aktiviteter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venter_pa_svar_kontakt_id_fkey"
            columns: ["kontakt_id"]
            isOneToOne: false
            referencedRelation: "kontakter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venter_pa_svar_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venter_pa_svar_salgsmulighet_id_fkey"
            columns: ["salgsmulighet_id"]
            isOneToOne: false
            referencedRelation: "salgsmuligheter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venter_pa_svar_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "investor_portefolje"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venter_pa_svar_selskap_id_fkey"
            columns: ["selskap_id"]
            isOneToOne: false
            referencedRelation: "selskaper"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      google_calendar_connection_status: {
        Row: {
          created_at: string | null
          gmail_last_synced_at: string | null
          gmail_sync_enabled: boolean | null
          last_synced_at: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          gmail_last_synced_at?: string | null
          gmail_sync_enabled?: boolean | null
          last_synced_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          gmail_last_synced_at?: string | null
          gmail_sync_enabled?: boolean | null
          last_synced_at?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      investor_mrr_trend: {
        Row: {
          churn_mrr: number | null
          mnd: string | null
          mrr: number | null
          ny_mrr: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      investor_noekkeltall: {
        Row: {
          antall_aktive: number | null
          antall_churn_12m: number | null
          antall_pause: number | null
          partner_mrr: number | null
          total_arr: number | null
          total_mrr: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      investor_portefolje: {
        Row: {
          arr: number | null
          bransje: string | null
          firmanavn: string | null
          id: string | null
          kunde_siden: string | null
          mrr: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          arr?: never
          bransje?: string | null
          firmanavn?: string | null
          id?: string | null
          kunde_siden?: string | null
          mrr?: never
          status?: never
        }
        Update: {
          arr?: never
          bransje?: string | null
          firmanavn?: string | null
          id?: string | null
          kunde_siden?: string | null
          mrr?: never
          status?: never
        }
        Relationships: []
      }
    }
    Functions: {
      claim_meta_lead_events: {
        Args: { p_lease_seconds?: number; p_limit?: number }
        Returns: {
          ad_id: string | null
          ad_name: string | null
          adgroup_id: string | null
          attempts: number
          campaign_id: string | null
          campaign_name: string | null
          created_time: string | null
          form_id: string | null
          form_name: string | null
          id: string
          last_error: string | null
          lead_id: string | null
          lead_payload: Json | null
          leadgen_id: string
          locked_until: string | null
          next_attempt_at: string
          page_id: string
          processed_at: string | null
          raw_change: NonNullable<Json>
          received_at: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "meta_lead_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      epost_har_tilgang: { Args: { _epost: string }; Returns: boolean }
      er_intern: { Args: { _user_id: string }; Returns: boolean }
      har_investorinnsyn: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      kan_redigere_crm: { Args: { _user_id: string }; Returns: boolean }
      lead_velkomst_stopp: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      meta_capi_claim: {
        Args: {
          p_id?: string
          p_lease_seconds?: number
          p_limit?: number
          p_miljo: string
        }
        Returns: {
          attempts: number
          claim_token: string | null
          created_at: string
          event_id: string
          event_name: string
          event_time: string
          id: string
          kilde: string
          last_error: string | null
          lead_id: string | null
          lead_opprettet_meta: string | null
          leadgen_id: string
          locked_until: string | null
          meta_lead_event_id: string | null
          meta_respons: Json | null
          milestone_key: string
          miljo: string
          next_attempt_at: string
          salgsmulighet_id: string | null
          sent_at: string | null
          stage_key: string
          status: string
          test_event_code: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "meta_capi_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      meta_capi_lead_anker: {
        Args: { p_lead_id: string }
        Returns: {
          created_at: string
          id: string
          kilde_lead_id: string | null
          lead_id: string | null
          lead_opprettet_meta: string | null
          leadgen_id: string
          meta_lead_event_id: string
          metode: string
          salgsmulighet_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "meta_capi_koblinger"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      meta_capi_legg_i_ko: {
        Args: {
          p_kilde: string
          p_lead_id: string
          p_lead_opprettet: string
          p_leadgen_id: string
          p_meta_lead_event_id: string
          p_salgsmulighet_id: string
          p_steg: string[]
        }
        Returns: undefined
      }
      meta_capi_sm_kobling: {
        Args: {
          p_sm: Omit<
            Database["public"]["Tables"]["salgsmuligheter"]["Row"],
            Database["public"]["Tables"]["salgsmuligheter"]["ComputedFields"]
          >
        }
        Returns: {
          created_at: string
          id: string
          kilde_lead_id: string | null
          lead_id: string | null
          lead_opprettet_meta: string | null
          leadgen_id: string
          meta_lead_event_id: string
          metode: string
          salgsmulighet_id: string | null
        }
        SetofOptions: {
          from: "salgsmuligheter"
          to: "meta_capi_koblinger"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      meta_capi_steg: {
        Args: { p_status: string; p_type: string }
        Returns: string[]
      }
      moete_forslag_til_salgsmulighet: {
        Args: { _moete_id: string }
        Returns: string
      }
      moete_til_salgsmulighet_kjor: {
        Args: {
          new: Omit<
            Database["public"]["Tables"]["aktiviteter"]["Row"],
            Database["public"]["Tables"]["aktiviteter"]["ComputedFields"]
          >
        }
        Returns: {
          ai_oppsummering: Json | null
          aktivitet_kilde: string | null
          beskrivelse: string
          created_at: string
          dato: string
          deltakere: string[] | null
          ekstern_id: string | null
          ekstern_provider: string | null
          eksterne_deltakere: string[]
          id: string
          kontakt_id: string | null
          lead_id: string | null
          moetenotater: string | null
          no_show: boolean
          partner_id: string | null
          prosjekt_id: string | null
          salgsmulighet_id: string | null
          selskap_id: string | null
          slutt_tid: string | null
          start_tid: string | null
          tittel: string | null
          type: Database["public"]["Enums"]["aktivitet_type"]
          updated_at: string
          user_id: string | null
        }
        SetofOptions: {
          from: "aktiviteter"
          to: "aktiviteter"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      opprett_sm_fra_moete: {
        Args: {
          _ansvarlig: string
          _epost: string
          _firmanavn: string
          _kontaktperson: string
          _lead_id: string
          _moete_id: string
          _neste_steg: string
          _notater: string
          _rolle: string
          _telefon: string
          _use_case: string
        }
        Returns: string
      }
      verify_meta_worker_token: { Args: { p_token: string }; Returns: boolean }
    }
    Enums: {
      aktivitet_type:
        | "Telefonsamtale"
        | "E-post"
        | "LinkedIn-melding"
        | "SMS"
        | "Møte"
        | "Notat"
      app_role: "admin" | "user" | "viewer" | "investor"
      integrasjon:
        | "Ingen"
        | "GastroPlanner"
        | "HubSpot"
        | "Lime"
        | "Salesforce"
        | "API"
        | "Annet"
      kanselleringsaarsak:
        | "Pris"
        | "Lav bruk"
        | "Teknisk utfordring"
        | "Manglende verdi"
        | "Byttet leverandør"
        | "Midlertidig stopp"
        | "Annet"
      kilde:
        | "Direkte salg"
        | "Partner"
        | "Inbound"
        | "Outbound"
        | "Nettside"
        | "LinkedIn"
        | "Referanse"
        | "Kald outbound"
        | "E-post"
        | "Telefon"
        | "Annet"
        | "Organisk"
        | "Facebook ads"
        | "Instantly kald e-post"
        | "Google ads"
        | "Kasoleads"
        | "Agent Builder"
      kundestatus: "Ikke kunde" | "Pilot" | "Live" | "Pause" | "Kansellert"
      kundetilstand: "Bra" | "Usikker" | "Risiko"
      lead_kilde:
        | "Nettside"
        | "LinkedIn"
        | "Partner"
        | "Referanse"
        | "Kald outbound"
        | "E-post"
        | "Telefon"
        | "Annet"
        | "Organisk"
        | "Facebook ads"
        | "Instantly kald e-post"
        | "Google ads"
        | "Kasoleads"
        | "Agent Builder"
        | "Meta Lead Ads"
      lead_status:
        | "Ny"
        | "Kontaktet"
        | "Kvalifisert"
        | "Ikke aktuelt"
        | "Konvertert til salg"
        | "Konvertert til partner"
        | "Svarte ikke telefon"
        | "Ikke fått tak i ennå"
      onboarding_status:
        | "Ikke startet"
        | "Pågår"
        | "Venter på kunde"
        | "Klar for live"
        | "Ferdig"
      oppgave_status: "Åpen" | "Pågår" | "Ferdig"
      partner_pipeline_status:
        | "Ny partnermulighet"
        | "Introduksjon"
        | "Demo / gjennomgang"
        | "Forhandling"
        | "Aktiv partner"
      partnerstatus: "Aktiv" | "Under onboarding" | "Inaktiv"
      partnertype:
        | "Provisjonspartner"
        | "Integrasjonspartner"
        | "Salgspartner"
        | "Strategisk partner"
      prioritet: "Lav" | "Medium" | "Høy"
      prosjekt_status:
        | "Ny"
        | "Skjema mottatt"
        | "I produksjon"
        | "Test med kunde"
        | "Live"
        | "Blokkert"
        | "Klar for live"
      provisjonstype: "Engangsprovisjon" | "Løpende provisjon" | "Hybrid"
      salgsmulighet_status:
        | "Møte booket"
        | "Behov avklart"
        | "Løsning presentert"
        | "Tilbud sendt"
        | "Kontrakt sendt"
        | "Vunnet"
        | "Tapt"
        | "Demo gjennomført"
        | "Demo-prosjekt"
      tapsaarsak:
        | "Pris"
        | "Ikke riktig timing"
        | "Valgte annen leverandør"
        | "Ikke behov"
        | "Teknisk / integrasjon"
        | "Annet"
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
      aktivitet_type: [
        "Telefonsamtale",
        "E-post",
        "LinkedIn-melding",
        "SMS",
        "Møte",
        "Notat",
      ],
      app_role: ["admin", "user", "viewer", "investor"],
      integrasjon: [
        "Ingen",
        "GastroPlanner",
        "HubSpot",
        "Lime",
        "Salesforce",
        "API",
        "Annet",
      ],
      kanselleringsaarsak: [
        "Pris",
        "Lav bruk",
        "Teknisk utfordring",
        "Manglende verdi",
        "Byttet leverandør",
        "Midlertidig stopp",
        "Annet",
      ],
      kilde: [
        "Direkte salg",
        "Partner",
        "Inbound",
        "Outbound",
        "Nettside",
        "LinkedIn",
        "Referanse",
        "Kald outbound",
        "E-post",
        "Telefon",
        "Annet",
        "Organisk",
        "Facebook ads",
        "Instantly kald e-post",
        "Google ads",
        "Kasoleads",
        "Agent Builder",
      ],
      kundestatus: ["Ikke kunde", "Pilot", "Live", "Pause", "Kansellert"],
      kundetilstand: ["Bra", "Usikker", "Risiko"],
      lead_kilde: [
        "Nettside",
        "LinkedIn",
        "Partner",
        "Referanse",
        "Kald outbound",
        "E-post",
        "Telefon",
        "Annet",
        "Organisk",
        "Facebook ads",
        "Instantly kald e-post",
        "Google ads",
        "Kasoleads",
        "Agent Builder",
        "Meta Lead Ads",
      ],
      lead_status: [
        "Ny",
        "Kontaktet",
        "Kvalifisert",
        "Ikke aktuelt",
        "Konvertert til salg",
        "Konvertert til partner",
        "Svarte ikke telefon",
        "Ikke fått tak i ennå",
      ],
      onboarding_status: [
        "Ikke startet",
        "Pågår",
        "Venter på kunde",
        "Klar for live",
        "Ferdig",
      ],
      oppgave_status: ["Åpen", "Pågår", "Ferdig"],
      partner_pipeline_status: [
        "Ny partnermulighet",
        "Introduksjon",
        "Demo / gjennomgang",
        "Forhandling",
        "Aktiv partner",
      ],
      partnerstatus: ["Aktiv", "Under onboarding", "Inaktiv"],
      partnertype: [
        "Provisjonspartner",
        "Integrasjonspartner",
        "Salgspartner",
        "Strategisk partner",
      ],
      prioritet: ["Lav", "Medium", "Høy"],
      prosjekt_status: [
        "Ny",
        "Skjema mottatt",
        "I produksjon",
        "Test med kunde",
        "Live",
        "Blokkert",
        "Klar for live",
      ],
      provisjonstype: ["Engangsprovisjon", "Løpende provisjon", "Hybrid"],
      salgsmulighet_status: [
        "Møte booket",
        "Behov avklart",
        "Løsning presentert",
        "Tilbud sendt",
        "Kontrakt sendt",
        "Vunnet",
        "Tapt",
        "Demo gjennomført",
        "Demo-prosjekt",
      ],
      tapsaarsak: [
        "Pris",
        "Ikke riktig timing",
        "Valgte annen leverandør",
        "Ikke behov",
        "Teknisk / integrasjon",
        "Annet",
      ],
    },
  },
} as const

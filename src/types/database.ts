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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      academic_calendar: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          entry_date: string
          entry_type: Database["public"]["Enums"]["calendar_entry_type"]
          id: string
          notice_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          entry_date: string
          entry_type: Database["public"]["Enums"]["calendar_entry_type"]
          id?: string
          notice_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          entry_date?: string
          entry_type?: Database["public"]["Enums"]["calendar_entry_type"]
          id?: string
          notice_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_calendar_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academic_calendar_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: true
            referencedRelation: "notices"
            referencedColumns: ["id"]
          },
        ]
      }
      academic_years: {
        Row: {
          created_at: string
          id: string
          is_current: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_current?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_current?: boolean
          name?: string
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: Database["public"]["Enums"]["user_role"] | null
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_role?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_correction_logs: {
        Row: {
          attendance_date: string
          attendance_id: string
          changed_at: string
          changed_by: string | null
          id: string
          new_status: Database["public"]["Enums"]["attendance_status"]
          old_status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          attendance_id: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status: Database["public"]["Enums"]["attendance_status"]
          old_status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        Update: {
          attendance_date?: string
          attendance_id?: string
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status?: Database["public"]["Enums"]["attendance_status"]
          old_status?: Database["public"]["Enums"]["attendance_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_correction_logs_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_correction_logs_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_correction_logs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          attendance_date: string
          course_id: string
          id: string
          is_locked: boolean
          marked_by: string | null
          semester_number: number
          status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
          submitted_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          course_id: string
          id?: string
          is_locked?: boolean
          marked_by?: string | null
          semester_number: number
          status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          attendance_date?: string
          course_id?: string
          id?: string
          is_locked?: boolean
          marked_by?: string | null
          semester_number?: number
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_banners: {
        Row: {
          button_link: string | null
          button_text: string | null
          created_at: string
          description: string | null
          desktop_image_url: string
          display_order: number
          id: string
          is_active: boolean
          mobile_image_url: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          desktop_image_url: string
          display_order?: number
          id?: string
          is_active?: boolean
          mobile_image_url: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string
          description?: string | null
          desktop_image_url?: string
          display_order?: number
          id?: string
          is_active?: boolean
          mobile_image_url?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      cms_contact_info: {
        Row: {
          address: string | null
          email: string | null
          google_maps_embed_url: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          email?: string | null
          google_maps_embed_url?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          email?: string | null
          google_maps_embed_url?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      cms_gallery_albums: {
        Row: {
          cover_image_url: string | null
          created_at: string
          event_date: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          event_date?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          event_date?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_gallery_photos: {
        Row: {
          album_id: string
          caption: string | null
          created_at: string
          id: string
          photo_url: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          caption?: string | null
          created_at?: string
          id?: string
          photo_url: string
        }
        Update: {
          album_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          photo_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "cms_gallery_photos_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "cms_gallery_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_public_faculty: {
        Row: {
          department: string | null
          qualification: string | null
          is_visible: boolean
          created_at: string
          designation: string
          display_order: number
          full_name: string
          id: string
          photo_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          department?: string | null
          qualification?: string | null
          is_visible?: boolean
          created_at?: string
          designation: string
          display_order?: number
          full_name: string
          id?: string
          photo_url?: string | null
          updated_at?: string
        }
        Update: {
          department?: string | null
          qualification?: string | null
          is_visible?: boolean
          created_at?: string
          designation?: string
          display_order?: number
          full_name?: string
          id?: string
          photo_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      complaints: {
        Row: {
          attachment_url: string | null
          created_at: string
          description: string
          faculty_id: string | null
          id: string
          sender_role: Database["public"]["Enums"]["user_role"]
          student_id: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          created_at?: string
          description: string
          faculty_id?: string | null
          id?: string
          sender_role: Database["public"]["Enums"]["user_role"]
          student_id?: string | null
          subject: string
        }
        Update: {
          attachment_url?: string | null
          created_at?: string
          description?: string
          faculty_id?: string | null
          id?: string
          sender_role?: Database["public"]["Enums"]["user_role"]
          student_id?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "complaints_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "complaints_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          code: string
          created_at: string
          duration_years: number
          id: string
          is_active: boolean
          name: string
          total_semesters: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          duration_years?: number
          id?: string
          is_active?: boolean
          name: string
          total_semesters?: number
        }
        Update: {
          code?: string
          created_at?: string
          duration_years?: number
          id?: string
          is_active?: boolean
          name?: string
          total_semesters?: number
        }
        Relationships: []
      }
      faculty: {
        Row: {
          created_at: string
          date_of_birth: string | null
          department: string | null
          designation: string | null
          email: string | null
          first_name: string
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"]
          id: string
          joining_date: string
          middle_name: string
          mobile_number: string
          profile_photo_url: string | null
          qualification: string | null
          residential_address: string | null
          status: Database["public"]["Enums"]["faculty_status"]
          surname: string
          teaching_experience: string | null
          updated_at: string
          user_id: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_of_birth?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          first_name: string
          full_name?: never
          gender: Database["public"]["Enums"]["gender_type"]
          id?: string
          joining_date: string
          middle_name: string
          mobile_number: string
          profile_photo_url?: string | null
          qualification?: string | null
          residential_address?: string | null
          status?: Database["public"]["Enums"]["faculty_status"]
          surname: string
          teaching_experience?: string | null
          updated_at?: string
          user_id?: string | null
          username: string
        }
        Update: {
          created_at?: string
          date_of_birth?: string | null
          department?: string | null
          designation?: string | null
          email?: string | null
          first_name?: string
          full_name?: never
          gender?: Database["public"]["Enums"]["gender_type"]
          id?: string
          joining_date?: string
          middle_name?: string
          mobile_number?: string
          profile_photo_url?: string | null
          qualification?: string | null
          residential_address?: string | null
          status?: Database["public"]["Enums"]["faculty_status"]
          surname?: string
          teaching_experience?: string | null
          updated_at?: string
          user_id?: string | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_subject_assignments: {
        Row: {
          created_at: string
          faculty_id: string
          id: string
          semester_number: number
          subject_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faculty_id: string
          id?: string
          semester_number: number
          subject_id: string
        }
        Update: {
          created_at?: string
          faculty_id?: string
          id?: string
          semester_number?: number
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_subject_assignments_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_subject_assignments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_applications: {
        Row: {
          applicant_role: Database["public"]["Enums"]["user_role"]
          created_at: string
          document_url: string | null
          faculty_id: string | null
          from_date: string
          id: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          reason: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["leave_status"]
          student_id: string | null
          to_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applicant_role: Database["public"]["Enums"]["user_role"]
          created_at?: string
          document_url?: string | null
          faculty_id?: string | null
          from_date: string
          id?: string
          leave_type: Database["public"]["Enums"]["leave_type"]
          reason: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["leave_status"]
          student_id?: string | null
          to_date: string
          updated_at?: string
        }
        Update: {
          applicant_role?: Database["public"]["Enums"]["user_role"]
          created_at?: string
          document_url?: string | null
          faculty_id?: string | null
          from_date?: string
          id?: string
          leave_type?: Database["public"]["Enums"]["leave_type"]
          reason?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["leave_status"]
          student_id?: string | null
          to_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_applications_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          audience: Database["public"]["Enums"]["notice_audience"]
          category: Database["public"]["Enums"]["notice_category"]
          created_at: string
          created_by: string | null
          description: string
          event_date: string | null
          external_link: string | null
          id: string
          image_url: string | null
          pdf_url: string | null
          target_semesters: number[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience: Database["public"]["Enums"]["notice_audience"]
          category?: Database["public"]["Enums"]["notice_category"]
          created_at?: string
          created_by?: string | null
          description: string
          event_date?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          pdf_url?: string | null
          target_semesters?: number[] | null
          title: string
          updated_at?: string
        }
        Update: {
          audience?: Database["public"]["Enums"]["notice_audience"]
          category?: Database["public"]["Enums"]["notice_category"]
          created_at?: string
          created_by?: string | null
          description?: string
          event_date?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          pdf_url?: string | null
          target_semesters?: number[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          mobile_number: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          mobile_number?: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          username?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          mobile_number?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      semester_teachers: {
        Row: {
          course_id: string
          faculty_id: string | null
          id: string
          semester_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          faculty_id?: string | null
          id?: string
          semester_number: number
          updated_at?: string
        }
        Update: {
          course_id?: string
          faculty_id?: string | null
          id?: string
          semester_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "semester_teachers_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "semester_teachers_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
        ]
      }
      semesters: {
        Row: {
          academic_year_label: string
          course_id: string
          id: string
          is_active: boolean
          semester_number: number
        }
        ComputedFields: never
        Insert: {
          academic_year_label: string
          course_id: string
          id?: string
          is_active?: boolean
          semester_number: number
        }
        Update: {
          academic_year_label?: string
          course_id?: string
          id?: string
          is_active?: boolean
          semester_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "semesters_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      student_academic_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          new_course_id: string | null
          new_semester: number | null
          previous_course_id: string | null
          previous_semester: number | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_course_id?: string | null
          new_semester?: number | null
          previous_course_id?: string | null
          previous_semester?: number | null
          student_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_course_id?: string | null
          new_semester?: number | null
          previous_course_id?: string | null
          previous_semester?: number | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_academic_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_academic_history_new_course_id_fkey"
            columns: ["new_course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_academic_history_previous_course_id_fkey"
            columns: ["previous_course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_academic_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          address: string
          admission_year: number
          application_id: string
          blood_group: Database["public"]["Enums"]["blood_group_type"] | null
          category: Database["public"]["Enums"]["category_type"]
          correction_fields: Json | null
          correction_note: string | null
          course_id: string
          created_at: string
          current_semester: number
          date_of_birth: string
          district: string
          email: string
          enrollment_number: string | null
          father_name: string
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"]
          graduated_at: string | null
          guardian_mobile: string
          guardian_name: string
          guardian_relationship: Database["public"]["Enums"]["guardian_relation_type"]
          id: string
          mobile_number: string
          pin_code: string
          profile_photo_url: string
          pwd: boolean | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          roll_number: string | null
          state: string
          status: Database["public"]["Enums"]["student_status"]
          student_id: string | null
          student_name: string
          surname: string
          taluka: string
          updated_at: string
          user_id: string | null
          village_city: string
        }
        ComputedFields: never
        Insert: {
          address: string
          admission_year: number
          application_id?: string
          blood_group?: Database["public"]["Enums"]["blood_group_type"] | null
          category: Database["public"]["Enums"]["category_type"]
          correction_fields?: Json | null
          correction_note?: string | null
          course_id: string
          created_at?: string
          current_semester: number
          date_of_birth: string
          district: string
          email: string
          enrollment_number?: string | null
          father_name: string
          full_name?: never
          gender: Database["public"]["Enums"]["gender_type"]
          graduated_at?: string | null
          guardian_mobile: string
          guardian_name: string
          guardian_relationship: Database["public"]["Enums"]["guardian_relation_type"]
          id?: string
          mobile_number: string
          pin_code: string
          profile_photo_url: string
          pwd?: boolean | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          roll_number?: string | null
          state: string
          status?: Database["public"]["Enums"]["student_status"]
          student_id?: string | null
          student_name: string
          surname: string
          taluka: string
          updated_at?: string
          user_id?: string | null
          village_city: string
        }
        Update: {
          address?: string
          admission_year?: number
          application_id?: string
          blood_group?: Database["public"]["Enums"]["blood_group_type"] | null
          category?: Database["public"]["Enums"]["category_type"]
          correction_fields?: Json | null
          correction_note?: string | null
          course_id?: string
          created_at?: string
          current_semester?: number
          date_of_birth?: string
          district?: string
          email?: string
          enrollment_number?: string | null
          father_name?: string
          full_name?: never
          gender?: Database["public"]["Enums"]["gender_type"]
          graduated_at?: string | null
          guardian_mobile?: string
          guardian_name?: string
          guardian_relationship?: Database["public"]["Enums"]["guardian_relation_type"]
          id?: string
          mobile_number?: string
          pin_code?: string
          profile_photo_url?: string
          pwd?: boolean | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          roll_number?: string | null
          state?: string
          status?: Database["public"]["Enums"]["student_status"]
          student_id?: string | null
          student_name?: string
          surname?: string
          taluka?: string
          updated_at?: string
          user_id?: string | null
          village_city?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "students_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string | null
          course_id: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          semester_number: number
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          course_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          semester_number: number
        }
        Update: {
          code?: string | null
          course_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          semester_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "subjects_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_entries: {
        Row: {
          course_id: string
          created_at: string
          day_of_week: number
          end_time: string
          faculty_id: string
          id: string
          is_draft: boolean
          lecture_type: Database["public"]["Enums"]["lecture_type"]
          semester_number: number
          slot_order: number
          start_time: string
          subject_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          day_of_week: number
          end_time: string
          faculty_id: string
          id?: string
          is_draft?: boolean
          lecture_type?: Database["public"]["Enums"]["lecture_type"]
          semester_number: number
          slot_order: number
          start_time: string
          subject_id: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          faculty_id?: string
          id?: string
          is_draft?: boolean
          lecture_type?: Database["public"]["Enums"]["lecture_type"]
          semester_number?: number
          slot_order?: number
          start_time?: string
          subject_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "timetable_entries_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_entries_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_entries_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_settings: {
        Row: {
          break_end: string | null
          break_start: string | null
          course_id: string
          id: string
          is_published: boolean
          published_at: string | null
          semester_number: number
          slots: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          break_end?: string | null
          break_start?: string | null
          course_id: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          semester_number: number
          slots?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          break_end?: string | null
          break_start?: string | null
          course_id?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          semester_number?: number
          slots?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "timetable_settings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bms_desk: { Args: {action:string; payload?:Json}; Returns:Json }
      bms_public_staff: { Args: Record<PropertyKey, never>; Returns:Json }
      check_student_uniqueness: {
        Args: { p_email: string; p_enrollment?: string; p_mobile: string }
        Returns: Json
      }
      current_faculty_id: { Args: Record<PropertyKey, never>; Returns: string }
      current_student_id: { Args: Record<PropertyKey, never>; Returns: string }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      is_semester_teacher_for: { Args: { sem: number }; Returns: boolean }
      publish_timetable: {
        Args: {
          p_break_end: string
          p_break_start: string
          p_course_id: string
          p_semester: number
        }
        Returns: undefined
      }
      resolve_login_email: {
        Args: { p_identifier: string; p_login_type: string }
        Returns: Json
      }
    }
    Enums: {
      attendance_status: "P" | "A" | "L" | "HD"
      blood_group_type:
        | "A+"
        | "A-"
        | "B+"
        | "B-"
        | "AB+"
        | "AB-"
        | "O+"
        | "O-"
        | "Unknown"
      calendar_entry_type: "Holiday" | "College Activity" | "Event"
      category_type: "General" | "EWS" | "SEBC" | "SC" | "ST"
      faculty_status: "active" | "inactive"
      gender_type: "Male" | "Female" | "Other" | "Prefer not to say"
      guardian_relation_type:
        | "Father"
        | "Mother"
        | "Brother"
        | "Sister"
        | "Uncle"
        | "Aunt"
        | "Other"
      leave_status: "pending" | "approved" | "rejected" | "cancelled"
      leave_type: "Full Day" | "Half Day" | "Multiple Days"
      lecture_type: "Theory" | "Practical"
      notice_audience:
        | "Public Website"
        | "All Students"
        | "Selected Semesters"
        | "All Faculty"
        | "All Students + Faculty"
      notice_category:
        | "General Notice"
        | "Event"
        | "Announcement"
        | "Recruitment"
        | "Other"
      student_status:
        | "pending"
        | "correction_required"
        | "rejected"
        | "active"
        | "graduated"
      user_role: "hod" | "faculty" | "student" | "librarian"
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
      attendance_status: ["P", "A", "L", "HD"],
      blood_group_type: [
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
        "Unknown",
      ],
      calendar_entry_type: ["Holiday", "College Activity", "Event"],
      category_type: ["General", "EWS", "SEBC", "SC", "ST"],
      faculty_status: ["active", "inactive"],
      gender_type: ["Male", "Female", "Other", "Prefer not to say"],
      guardian_relation_type: [
        "Father",
        "Mother",
        "Brother",
        "Sister",
        "Uncle",
        "Aunt",
        "Other",
      ],
      leave_status: ["pending", "approved", "rejected", "cancelled"],
      leave_type: ["Full Day", "Half Day", "Multiple Days"],
      lecture_type: ["Theory", "Practical"],
      notice_audience: [
        "Public Website",
        "All Students",
        "Selected Semesters",
        "All Faculty",
        "All Students + Faculty",
      ],
      notice_category: [
        "General Notice",
        "Event",
        "Announcement",
        "Recruitment",
        "Other",
      ],
      student_status: [
        "pending",
        "correction_required",
        "rejected",
        "active",
        "graduated",
      ],
      user_role: ["hod", "faculty", "student", "librarian"],
    },
  },
} as const

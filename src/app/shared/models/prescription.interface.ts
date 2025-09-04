export interface PrescriptionData {
    right_sphere: number;
    left_sphere: number;
    right_cylinder: number;
    left_cylinder: number;
    right_axis: number;
    left_axis: number;
    right_add: number;
    left_add: number;
    right_pd: number;
    left_pd?: number;
    two_pd: boolean;
    has_prism_value: boolean;
    right_prism_vertical: number;
    left_prism_vertical: number;
    right_vertical_base_direction: 'n/a' | 'up' | 'down';
    left_vertical_base_direction: 'n/a' | 'up' | 'down';
    right_prism_horizontal: number;
    left_prism_horizontal: number;
    right_horizontal_base_direction: 'n/a' | 'in' | 'out';
    left_horizontal_base_direction: 'n/a' | 'in' | 'out';
}
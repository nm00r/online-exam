import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from '../../../core/models/auth.model';
import { ChangePasswordPayload, UpdateProfilePayload } from '../../../core/models/user.model';

export const AccountActions = createActionGroup({
  source: 'Account',
  events: {
    'Load Profile': emptyProps(),
    'Load Profile Success': props<{ user: User }>(),
    'Load Profile Failure': props<{ error: string }>(),

    'Update Profile': props<{ payload: UpdateProfilePayload }>(),
    'Update Profile Success': props<{ user: User }>(),
    'Update Profile Failure': props<{ error: string }>(),

    'Change Password': props<{ payload: ChangePasswordPayload }>(),
    'Change Password Success': emptyProps(),
    'Change Password Failure': props<{ error: string }>(),

    'Open Email Modal': emptyProps(),
    'Close Email Modal': emptyProps(),
    'Set Email Step': props<{ step: 0 | 1 }>(),

    'Request Email Change': props<{ newEmail: string }>(),
    'Request Email Change Success': props<{ newEmail: string }>(),
    'Request Email Change Failure': props<{ error: string }>(),

    'Confirm Email Change': props<{ code: string }>(),
    'Confirm Email Change Success': props<{ user: User }>(),
    'Confirm Email Change Failure': props<{ error: string }>(),

    'Open Delete Modal': emptyProps(),
    'Close Delete Modal': emptyProps(),

    'Delete Account': emptyProps(),
    'Delete Account Success': emptyProps(),
    'Delete Account Failure': props<{ error: string }>(),

    'Clear Errors': emptyProps(),
    'Clear Toast': emptyProps(),
  },
});

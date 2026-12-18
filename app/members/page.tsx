import type {Metadata} from 'next';
import {MemberDirectory} from './member-directory';
import {publicMetadata} from '../seo';

export const metadata:Metadata=publicMetadata('/members/', 'Meet our members | WisConnect', 'Meet the business owners, advisers and community builders behind WisConnect. Explore their experience, stories and business connections.');

export default function MembersPage(){return <MemberDirectory/>;}

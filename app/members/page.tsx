import type {Metadata} from 'next';
import {MemberDirectory} from './member-directory';

export const metadata:Metadata={title:'Meet our members | WisConnect',description:'Meet the business owners, advisers and community builders behind WisConnect. Explore their experience, stories and business connections.'};

export default function MembersPage(){return <MemberDirectory/>;}

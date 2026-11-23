import { IQueryConfig, IQueryParams, IQueryResult, PrismaCountArgs, PrismaFindManyArgs, PrismaModelDelegate, PrismaNumberFilter, PrismaStringFilter, PrismaWhereConditions } from "../interfaces/query.interface";

// T = Model Type doctor/patient   its for generec type,which model is parcing
export class QueryBuilder<
T, 
TWhereInput = Record<string, unknown>, //where input type is serching id/fild in db ;Record<string, unknown> object type
TInclude = Record<string, unknown>   //include object meaning relation kora j model golo ace,oi model golor sathe db join koece,doctor er under e j related fields golo ace segolo k populate kore data ditce.

> {
    private query : PrismaFindManyArgs;  //where,include,select,order by
    private countQuery : PrismaCountArgs; //pagination related page num howmany data show
    private page : number = 1;
    private limit : number = 10;
    private skip : number = 0;
    private sortBy : string = 'createdAt';
    private sortOrder : 'asc' | 'desc' = 'desc';
    private selectFields: Record<string, boolean> | undefined;


    constructor(
        private model : PrismaModelDelegate,// model name
        private queryParams : IQueryParams, // req.query=name...kon kon fild er upore tar name dbo
        private config : IQueryConfig = {} //kon kon fild er upore search operation calabe setar config dibo namw/email/gender
    ){
        this.query = {
            where : {},
            include : {},
            orderBy : {},
            skip : 0,
            take : 10,
        };

        this.countQuery ={
            where : {},
        }
    }

    search() : this {
        
        const {searchTerm} = this.queryParams;// cardualogy
        const { searchableFields} = this.config;
        // doctorSearchableFields = ['user.name', 'user.email', 'specialties.specialty.title' , 'specialties.specialty.description']
        if(searchTerm && searchableFields && searchableFields.length > 0){
            const searchConditions : Record<string, unknown>[] = searchableFields.map((field) => {
                if(field.includes(".")){
                    const parts = field.split("."); // nested obj -> 'user.name'--->  user   name --> 2 part (one relation, 2nd nestedField)

                    if(parts.length === 2){
                        const [relation, nestedField] = parts;

                        const stringFilter : PrismaStringFilter = { // partial search matching string
                            contains : searchTerm, // name=korim
                            mode : 'insensitive' as const,
                        }

                        return {
                            [relation] : {
                                [nestedField] : stringFilter
                            }
                        }
                    }else if(parts.length === 3){
                        const [relation, nestedRelation, nestedField] = parts;  // 3 part 'specialties.specialty.description'

                        const stringFilter : PrismaStringFilter = {
                            contains : searchTerm,
                            mode : 'insensitive' as const,
                        }

                        return {
                            [relation] : {
                                some :{
                                    [nestedRelation]: {
                                        [nestedField]: stringFilter
                                    }
                                }
                            }
                        }
                    }
                    
                }
                // direct field search by email/name no nesting
                const stringFilter: PrismaStringFilter = {
                    contains: searchTerm,
                    mode: 'insensitive' as const,
                }

                return {
                    [field]: stringFilter 
                }
            }
        )
        
        //search condition akti obj er array [{}] golo actual query  er modhe add korte hobe
        const whereConditions = this.query.where as PrismaWhereConditions

        whereConditions.OR = searchConditions; //ay fild e na pele onno fild e search kore khoje ber korbe

        const countWhereConditions = this.countQuery.where as PrismaWhereConditions;
        countWhereConditions.OR = searchConditions;
        }

        return this;
    }
    //doctors?searchTerm=john&page=1&sortBy=name&specialty=cardiology&appointmentFee[lt]=100 => {}
    //need not fixed valu for filter ex: lessthen 100 { specialty: 'cardiology', appointmentFee: { lt: '100' } }
//     filter() : this {
//         // config types থেকে অনুমোদিত ফিল্টার ফিল্ডগুলোর তালিকা নেওয়া হচ্ছে
//         const { filterableFields } = this.config;
//         // যে প্যারামিটারগুলো ফিল্টারিংয়ের জন্য নয় (যেমন: পেজিনেশন, সর্টিং, সার্চ), সেগুলোর তালিকা//query theke kico  fixed value fild golo alada kore bad dite hobe
//         const excludedField = ['searchTerm', 'page', 'limit', 'sortBy', 'sortOrder', 'fields', 'include']; 
        
//         // শুধুমাত্র ফিল্টার করার উপযোগী প্যারামিটারগুলো জমা রাখার জন্য একটি ফাঁকা অবজেক্ট
//         const filterParams : Record<string, unknown> = {}; 
       
//         //Object ->{ specialty: 'cardiology', appointmentFee: { lt: '100' } }
//         //          {  key    :    value  }
//         //object.keys er modhe pathaia dbo this.queryParams ; oi params asbe url theke
//         // URL থেকে আসা সব queryParams-এর ওপর লুপ চালানো হচ্ছে
//         Object.keys(this.queryParams).forEach((key) => {
//             // যদি প্যারামিটারটি excludedField-এর তালিকায় না থাকে, তবেই সেটি filterParams-এ under নেওয়া হবে
//             if(!excludedField.includes(key)){ 
//                 filterParams[key] = this.queryParams[key]; // tahole queryparam er key filterparams e bosne & it is without excludfield
//             }
//         })
//         // মূল ডেটা আনার কুয়েরি এবং মোট ডেটা গণনার (count) কুয়েরির 'where' অবজেক্টের রেফারেন্স নেওয়া হচ্ছে
//         const queryWhere = this.query.where as Record<string, unknown>;
//         const countQueryWhere = this.countQuery.where as Record<string, unknown>;
//        // বাছাইকৃত filterParams-এর প্রতিটি কী (key) এবং ভ্যালু নিয়ে কাজ শুরু
//         Object.keys(filterParams).forEach((key) => {
//             const value = filterParams[key];
//             // ভ্যালু যদি undefined বা খালি স্ট্রিং ("") হয়, তবে সেটি বাদ দিয়ে পরেরটিতে চলে যাবে
//             if(value === undefined || value === ""){
//                 return;
//             }
//             // চেক করা হচ্ছে এই ফিল্ডটি দিয়ে ফিল্টার করার অনুমতি (filterableFields)  আছে কি না
//             const isAllowedField = !filterableFields || filterableFields.length === 0 || filterableFields.includes(key);

            
//             // doctorFilterableFields = ['specialties.specialty.title', 'appointmentFee']
//             // /doctors?appointmentFee[lt]=100&appointmentFee[gt]=50 => { appointmentFee: { lt: '100', gt: '50' } }

//             // /doctors?user.name=John => theke  { user: { name: 'John' } } ropantor kora
//             // ১. নেস্টেড বা রিলেশনাল ফিল্টারিং (যদি key-এর ভেতরে ডট '.' থাকে, যেমন: user.name বা specialties.specialty.title)
//             if(key.includes(".")){
//                 const parts = key.split("."); // ডট দিয়ে ভেঙে অ্যারে তৈরি করা হচ্ছে
//                 // কনফিগারেশনে filterableFields দেওয়া থাকলে এবং এই ফিল্ডটি তাতে না থাকলে স্কিপ করবে
//                 if(filterableFields && !filterableFields.includes(key)){
//                     return;
//                 }


                
//                 //if আপনার URL-এ এসেছে: ?user.name=John।
//                 //এর আগে কোডটি key.split(".") করে parts অ্যারেতে ['user', 'name'] রেখেছে। 
//                 // যেহেতু এর দৈর্ঘ্য (length) ২, তাই কোডটি এই ব্লকে ঢুকবে:
//                 if(parts.length === 2){
//                     const [relation, nestedField] = parts;
//                     // Array Destructuring: এখানে relation ভেরিয়েবলে 'user' এবং nestedField ভেরিয়েবলে 'name' জমা হলো।
//                     // • অবজেক্ট তৈরি: এটি চেক করছে where অবজেক্টের ভেতরে আগে থেকেই user নামে কোনো অবজেক্ট আছে কি না। না থাকলে, এটি where: { user: {} } তৈরি করে নেবে (যাতে পরবর্তীতে user-এর ভেতরে ডেটা রাখতে গেলে এরর না দেয়)।
//                     //• কেন চেক করা জরুরি? কারণ URL-এ যদি একই সাথে ?user.name=John&user.email=john@mail.com আসে, তবে দ্বিতীয়বার যেন আগের user অবজেক্টটি মুছে নতুন ফাঁকা অবজেক্ট তৈরি না হয়।
//                     if(!queryWhere[relation]){
//                         queryWhere[relation] = {};
//                         countQueryWhere[relation] = {};
//                     }
// // মান বসানো: এখানে queryRelation মানেই হলো where.user। এর ভেতরে [nestedField] অর্থাৎ name কী (key) হিসেবে বসানো হলো এবং 
// // parseFilterValue('John') দিয়ে মানটি সেট করা হলো।
// // চূড়ান্ত আউটপুট: where: { user: { name: 'John' } }। এরপর return দিয়ে লুপের এই ধাপ শেষ করা হলো।
//                     const queryRelation = queryWhere[relation] as Record<string, unknown>;
//                     const countRelation = countQueryWhere[relation] as Record<string, unknown>;
//                     queryRelation[nestedField] = this.parseFilterValue(value);
//                     countRelation[nestedField] = this.parseFilterValue(value);
//                     return;
//                 } 
//                 //এটি মূলত Many-to-Many রিলেশনের ক্ষেত্রে ব্যবহৃত হয়। ধরুন, একজন ডাক্তারের একাধিক স্পেশালিটি থাকতে পারে। 
//                 // URL-এ এসেছে: ?specialties.specialty.title=Cardiology।
//                //এখানে parts হলো ['specialties', 'specialty', 'title'] (দৈর্ঘ্য ৩)।
//                //• relation = 'specialties', nestedRelation = 'specialty',nestedField = 'title'key
//                //some filtering er jnno, একজন ডাক্তারের অনেকগুলো specialty থাকতে পারে under specialties Array,
//                //  তাই এখানে { specialties: { some: {} } } কাঠামো তৈরি করা হলো।
//                 else if(parts.length === 3){
//                     const [relation, nestedRelation, nestedField] = parts;

//                     if(!queryWhere[relation]){
//                         queryWhere[relation] = {
//                             some: {}
//                         };
//                         countQueryWhere[relation] = {
//                             some: {}
//                         };
//                     }
                    
//                     const queryRelation = queryWhere[relation] as Record<string, unknown>;
//                     const countRelation = countQueryWhere[relation] as Record<string, unknown>;
//               //কোনো কারণে যদি specialties অবজেক্টটি আগে থেকে তৈরি থাকে কিন্তু তার ভেতরে some না থাকে, 
//               // তবে এখানে some: {} তৈরি করে নিশ্চিত করা হলো। এরপর querySome ভেরিয়েবলে
//               //  where.specialties.some-এর রেফারেন্স নেওয়া হলো।
//                     if(!queryRelation.some){
//                         queryRelation.some = {};
//                     }
//                     if(!countRelation.some){
//                         countRelation.some = {};
//                     }
//               //• ভেতরের অবজেক্ট ও মান বসানো: some-এর ভেতরে 
//               // specialty: {} তৈরি করা হলো এবং তার ভেতরে
//               //  title: 'Cardiology' বসিয়ে দেওয়া হলো।
//                     const querySome = queryRelation.some as Record<string, unknown>;
//                     const countSome = countRelation.some as Record<string, unknown>;

// //• চূড়ান্ত আউটপুট:javascript

// //  where: {
//  //   specialties: {
//  //     some: {
//  //       specialty: { title: 'Cardiology' }
//  //     }
//  //   }
//  // },
//  // include: {
//  //   specialties: {
//   //    include: { specialty: true }
//   //  }
//  // }

//                     if(!querySome[nestedRelation]){
//                         querySome[nestedRelation] = {};
//                     }

//                     if(!countSome[nestedRelation]){
//                         countSome[nestedRelation] = {};
//                     }

//                     const queryNestedRelation = querySome[nestedRelation] as Record<string, unknown>;
//                     const countNestedRelation = countSome[nestedRelation] as Record<string, unknown>;

//                     queryNestedRelation[nestedField] = this.parseFilterValue(value);
//                     countNestedRelation[nestedField] = this.parseFilterValue(value);

//                     return;
//                 }

//             }
//             //• যদি কী-ওয়ার্ডটিতে কোনো ডট (.) না থাকে (অর্থাৎ সেটি নেস্টেড রিলেশন না হয়), তবে কোডটি এখানে আসবে।
//             //• শুরুতে আমরা চেক করেছিলাম ফিল্ডটি filterableFields তালিকায় অনুমোদিত কি না (isAllowedField)  
//             // যদি . না হয় (যেমন ইউজার যদি URL-এ ভুলবশত বা হ্যাক করার উদ্দেশ্যে ?password=123 পাঠায়),
//             //  তবে এই লাইনটি সেটিকে ব্লক করে দেবে এবং return করে পরের প্যারামিটারে চলে যাবে।

//             if (!isAllowedField) {
//                 return;
//             }
//             //অনেক সময় আমাদের নির্দিষ্ট মানের বদলে কম বা বেশি (Range) দিয়ে ফিল্টার করতে হয়। 
//             // যেমন: ?appointmentFee[lt]=100&appointmentFee[gt]=50।
//             //Express বা Query Parser এই URL-কে নিচের মতো অবজেক্টে রূপান্তর করে:
//            //{ appointmentFee: { lt: '100', gt: '50' } }।
//            //• শর্ত চেক: জাভাস্ক্রিপ্টে null এবং Array-এর টাইপও 'object' দেখায়। তাই নিশ্চিত করা হচ্ছে যে value আসলেই একটি সাধারণ অবজেক্ট ({ lt: '100', gt: '50' }), null বা অ্যারে নয়।
// //• রূপান্তর: এরপর this.parseRangeFilter() মেথডটি কল করা হয়, যা স্ট্রিং '100' ও '50'-কে সংখ্যায় (Number) রূপান্তর করে { lt: 100, gt: 50 } রিটার্ন করে।
// //• চূড়ান্ত আউটপুট: where: { appointmentFee: { lt: 100, gt: 50 } }।
//             if(typeof value === 'object' && value !== null && !Array.isArray(value)){
//                 queryWhere[key] = this.parseRangeFilter(value as Record<string, string | number>);
//                 countQueryWhere[key] = this.parseRangeFilter(value as Record<string, string | number>);
//                 return;
//             }

//             //• কাজ: ওপরের কোনো শর্তেই যদি না পড়ে—অর্থাৎ ফিল্ডটি যদি নেস্টেড না হয়, অনুমোদিত হয় এবং এর মান কোনো রেঞ্জ অবজেক্ট না হয়ে সরাসরি একটি মান হয় (যেমন: ?gender=MALE বা ?isDeleted=false বা ?experiance=5)—তবে কোডটি একদম শেষে এখানে আসবে।
// //• parseFilterValue(value) মেথডটি 'false' স্ট্রিংকে বুলিয়ান false-এ এবং '5' স্ট্রিংকে নাম্বার 5-এ রূপান্তর করে সরাসরি where অবজেক্টে বসিয়ে দেবে।
// //• চূড়ান্ত আউটপুট: where: { gender: 'MALE', isDeleted: false }।

//             queryWhere[key] = this.parseFilterValue(value);
//             countQueryWhere[key] = this.parseFilterValue(value);
//         })
//         return this;
//     }

filter(): this {
    const { filterableFields } = this.config;
    const excludedFields = ['searchTerm', 'page', 'limit', 'sortBy', 'sortOrder', 'fields', 'include'];
    const filterParams: Record<string, unknown> = {};

    // ১. পেজিনেশন ও সার্চ বাদে বাকি ফিল্টার প্যারামিটারগুলো আলাদা করা
    Object.keys(this.queryParams).forEach((key) => {
        if (!excludedFields.includes(key)) {
            filterParams[key] = this.queryParams[key];
        }
    });

    const queryWhere = this.query.where as Record<string, unknown>;
    const countQueryWhere = this.countQuery.where as Record<string, unknown>;

    // ২. প্রতিটি ফিল্টার প্যারামিটার প্রসেস করা
    Object.keys(filterParams).forEach((key) => {
        const value = filterParams[key];

        // ফাঁকা ভ্যালু বাদ দেওয়া
        if (value === undefined || value === "") return;

        // ফিল্ডটি ফিল্টার করার অনুমতি আছে  if (কনফিগারেশনে তালিকা দেওয়া না থাকলে,(ফাঁকা অ্যারে [] দেওয়া থাকলে),(তালিকায় ফিল্ডটির নাম থাকলে):যেমন: ['gender', 'appointmentFee']
        const isAllowedField = !filterableFields || filterableFields.length === 0 || filterableFields.includes(key);
        if (!isAllowedField) return;

        // ৩. নেস্টেড বা রিলেশনাল ফিল্টারিং (যেমন: user.name অথবা specialties.specialty.title)
        if (key.includes(".")) {
            const parts = key.split("."); // user.name as key & value = John ; -> transfotm [ user, name ] as [relation, nestedField] 

            // ২ লেভেল রিলেশন (যেমন: ?user.name=John -> { user: { name: 'John' } })
            if (parts.length === 2) {
                const [relation, nestedField] = parts; 

                if (!queryWhere[relation])
                    queryWhere[relation] = {};

                if (!countQueryWhere[relation]) 
                    countQueryWhere[relation] = {};

                (queryWhere[relation] as Record<string, unknown>)[nestedField] = this.parseFilterValue(value);
                (countQueryWhere[relation] as Record<string, unknown>)[nestedField] = this.parseFilterValue(value);
                return;
            }

            // ৩ লেভেল Many-to-Many রিলেশন (যেমন: ?specialties.specialty.title=Cardiology)
            if (parts.length === 3) {
                const [relation, nestedRelation, nestedField] = parts;

                if (!queryWhere[relation]) 
                    queryWhere[relation] = { some: {} };

                if (!countQueryWhere[relation]) 
                    countQueryWhere[relation] = { some: {} };

                const queryRelation = queryWhere[relation] as Record<string, unknown>;
                const countRelation = countQueryWhere[relation] as Record<string, unknown>;

                if (!queryRelation.some) 
                    queryRelation.some = {};

                if (!countRelation.some) 
                    countRelation.some = {};

                const querySome = queryRelation.some as Record<string, unknown>;
                const countSome = countRelation.some as Record<string, unknown>;

                if (!querySome[nestedRelation]) 
                    querySome[nestedRelation] = {};

                if (!countSome[nestedRelation]) 
                    countSome[nestedRelation] = {};

                (querySome[nestedRelation] as Record<string, unknown>)[nestedField] = this.parseFilterValue(value);
                (countSome[nestedRelation] as Record<string, unknown>)[nestedField] = this.parseFilterValue(value);
                return;
            }
        }

        // ৪. রেঞ্জ ফিল্টারিং (যেমন: ?appointmentFee[lt]=100 -> { appointmentFee: { lt: 100 } })
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            const parsedRange = this.parseRangeFilter(value as Record<string, string | number>);
            queryWhere[key] = parsedRange;
            countQueryWhere[key] = parsedRange;
            return;
        }

        // ৫. সাধারণ সরাসরি ফিল্টারিং (যেমন: ?gender=MALE বা ?isDeleted=false)
        const parsedValue = this.parseFilterValue(value);
        queryWhere[key] = parsedValue;
        countQueryWhere[key] = parsedValue;
    });

    return this;
}


    paginate() : this {
        //page and limit k number e poriborton korbo
          const page = Math.max(1, Math.floor(Number(this.queryParams.page)) || 1);
          const limit = Math.max(1, Math.floor(Number(this.queryParams.limit)) || 10);

          this.page = page;
          this.limit = limit;
          this.skip = (page - 1) * limit;
          //    total data= 45
          // limit per page= 10
          // total page 5 & now select page number = 3
// select 3য় পেজ; skip=(3 - 1) * 10 = 2০টি data	বাদ
// (১ম ও ২য় পেজের ২০টি বাদ) ২১ থেকে ৩০ নম্বর প্রোডাক্ট 


           this.query.skip = this.skip;
           this.query.take = this.limit;

         return this;
    }

    sort () : this {
        const sortBy = this.queryParams.sortBy || 'createdAt';
        const sortOrder = this.queryParams.sortOrder === 'asc' ? 'asc' : 'desc';

        this.sortBy = sortBy;
        this.sortOrder = sortOrder;

        // /doctors?sortBy=user.name&sortOrder=asc => orderBy: { user: { name: 'asc' } }

        if(sortBy.includes(".")){
            const parts = sortBy.split(".");

            if(parts.length === 2){
                const [relation, nestedField] = parts;

                this.query.orderBy = {
                    [relation] : {
                        [nestedField] : sortOrder
                    }
                }
            }else if(parts.length === 3){
                const [relation, nestedRelation, nestedField] = parts;

                this.query.orderBy = {
                    [relation] : {
                        [nestedRelation] : {
                            [nestedField] : sortOrder
                        }
                    }
                }
            }else{
                this.query.orderBy = {
                    [sortBy] : sortOrder
                }
            }
        }else{
            this.query.orderBy = {
                [sortBy]: sortOrder
            }
        }
        return this;
    }

    fields() : this {
        const fieldsParam = this.queryParams.fields;
        // /doctors?fields=id,name,user => select: { id: true, name: true, user: { select: { name: true } } }

        //no nested field selection for now, only direct fields
        if(fieldsParam && typeof fieldsParam === 'string'){
            const fieldsArray = fieldsParam?.split(",").map(field => field.trim());
            this.selectFields = {};

            fieldsArray?.forEach((field) => {
                if (this.selectFields) {
                    this.selectFields[field] = true;
                }
            })

            this.query.select = this.selectFields as Record<string, boolean | Record<string, unknown>>;

            delete this.query.include;
        }
        return this;
    }

    include(relation : TInclude) : this{
        if(this.selectFields){
            return this
        }

        //if fields method is, include method will be ignored to prevent conflict between select and include
        this.query.include = { ...(this.query.include as Record<string, unknown>), ...(relation as Record<string, unknown>) };

        return this;
    }

    dynamicInclude(
        includeConfig : Record<string, unknown>,
        defaultInclude ?: string[]
    ) : this{

        if(this.selectFields){
            return this;
        }

        const result : Record<string, unknown> = {};

        defaultInclude?.forEach((field) => {
            if(includeConfig[field]){
                result[field] = includeConfig[field];
            }
        })

        const includeParam = this.queryParams.include as string | undefined;

        if(includeParam && typeof includeParam === 'string'){
            const requestedRelations = includeParam.split(",").map(relation => relation.trim());

            requestedRelations.forEach((relation) => {
                if(includeConfig[relation]){
                    result[relation] = includeConfig[relation];
                }
            })
        }

        this.query.include = {...(this.query.include as Record<string, unknown>), ...result };

        return this;
    }

    where(condition : TWhereInput) : this {

        this.query.where =  this.deepMerge(this.query.where as Record<string, unknown>, condition as Record<string, unknown>);

        this.countQuery.where = this.deepMerge(this.countQuery.where as Record<string, unknown>, condition as Record<string, unknown>);

        return this;
    }

    async execute() : Promise<IQueryResult<T>> {
        const [total, data] = await Promise.all([
            this.model.count(this.countQuery as Parameters<typeof this.model.count>[0]),
            this.model.findMany(this.query as Parameters<typeof this.model.findMany>[0])
        ])

        const totalPages = Math.ceil(total / this.limit);

        return {
            data : data as T[],
            meta : {
                page : this.page,
                limit : this.limit,
                total,
                totalPages,
            }
        }

    }

    async count() : Promise<number> {
        return await this.model.count(this.countQuery as Parameters<typeof this.model.count>[0]);
    }

    getQuery() : PrismaFindManyArgs {
        return this.query;
    }

    private deepMerge(target : Record<string, unknown>, source : Record<string, unknown>) : Record<string, unknown> {

        const result = {...target};

        for(const key in source){
            if(source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])){
                if(result[key] && typeof result[key] === 'object' && !Array.isArray(result[key])){
                    result[key] = this.deepMerge(result[key] as Record<string, unknown>, source[key] as Record<string, unknown>);
                }else{
                    result[key] = source[key];
                }
            }else{
                result[key] = source[key];
            }
        }
        return result;
    }

    private parseFilterValue(value : unknown) : unknown {

        if(value === 'true'){
            return true;
        }
        if(value === 'false'){
            return false;
        }

        if(typeof value === 'string' && !isNaN(Number(value)) && value != ""){
            return Number(value);
        }

        if(Array.isArray(value)){
            return { in : value.map((item) => this.parseFilterValue(item)) }
        }

        return value;
    }

    private parseRangeFilter(value : Record<string, string | number>) : PrismaNumberFilter | PrismaStringFilter | Record<string, unknown> {

        const rangeQuery: Record<string, string | number | (string | number)[] > = {};

        Object.keys(value).forEach((operator) => {
            const operatorValue = value[operator];


            const parsedValue : string | number = typeof operatorValue === 'string' && !isNaN(Number(operatorValue)) ? Number(operatorValue) : operatorValue;

            switch(operator){
                case 'lt':
                case 'lte':
                case 'gt':
                case 'gte':
                case 'equals':
                case 'not':
                case 'contains':
                case 'startsWith':
                case 'endsWith':
                    rangeQuery[operator] = parsedValue;
                    break;

                case 'in':
                case 'notIn':
                    if(Array.isArray(operatorValue)){
                        rangeQuery[operator] = operatorValue
                    }else {
                        rangeQuery[operator] = [parsedValue];
                    }
                    break;
                default:
                    break;

            }
        });

        return Object.keys(rangeQuery).length > 0 ? rangeQuery : value;
    }
}




//11 এখানে < > চিহ্নের ভেতরে তিনটি জেনেরিক প্যারামিটার নেওয়া হয়েছে, 
// যাতে এই একই QueryBuilder ক্লাসটি শুধু Doctor নয়, বরং Patient, Appointment  বা যেকোনো Prisma মডেলের জন্য রিইউজ (Reuse) করা যায়:
// • T: এটি হলো আউটপুট ডেটার টাইপ (যেমন: Doctor বা Patient)। শেষে execute() মেথডটি T[] অর্থাৎ ওই মডেলের ডেটার অ্যারে রিটার্ন করবে।
// • TWhereInput: এটি Prisma-র নিজস্ব WhereInput টাইপ গ্রহণ করে (যেমন: Prisma.DoctorWhereInput)। এর ফলে .where() মেথড কল করার সময় আপনি অটো-সাজেশন পাবেন এবং ভুল ফিল্ড লিখলে TypeScript এরর দেবে। কেউ যদি এটি পাস না করে, তবে ডিফল্টভাবে Record<string, unknown> ধরে নেবে।
// • TInclude: এটি Prisma-র Include টাইপ গ্রহণ করে (যেমন: Prisma.DoctorInclude)। এর ফলে .include() মেথডে user er sathe many রিলেশনাল টেবিলগুলোর নাম লেখার সময় টাইপ সেফটি পাওয়া যায়।

//22 এগুলো ক্লাসের ভেতরের নিজস্ব ভেরিয়েবল (private হওয়ায় ক্লাসের বাইরে থেকে সরাসরি পরিবর্তন করা যাবে না):
// • query: এটি মূল অবজেক্ট, যা শেষ পর্যন্ত prisma.model.findMany(this.query)-এর ভেতরে পাঠানো হবে। এর ভেতরে where, include, select, orderBy, skip, take জমা হতে থাকবে।
// • countQuery: পেজিনেশনের মোট পেজ সংখ্যা বের করার জন্য prisma.model.count(this.countQuery) চালাতে হয়। যেহেতু count কুয়েরিতে skip, take বা include লাগে না—শুধু where শর্ত লাগে—তাই এটি আলাদা রাখা হয়েছে।
// • page, limit, skip: পেজিনেশনের হিসাব রাখার জন্য ডিফল্ট মান হিসেবে ১ নম্বর পেজ (page = 1) এবং প্রতি পেজে ১০টি ডেটা (limit = 10) সেট করা আছে।
// • sortBy, sortOrder: ডিফল্টভাবে ডেটাগুলো createdAt ফিল্ডের ওপর ভিত্তি করে নতুন থেকে পুরাতন ক্রমে (desc) সাজানো থাকবে।
// • selectFields: ক্লায়েন্ট যদি নির্দিষ্ট কিছু ফিল্ড চায় (?fields=name,email), তবে সেগুলো এখানে জমা হবে।


// 33যখনই আপনি new QueryBuilder(...) লিখবেন, তখন এই কনস্ট্রাক্টর ফাংশনটি সবার আগে চলবে:
// • প্যারামিটার রিসিভ করা (Parameter Properties): প্যারামিটারের আগে private লেখার কারণে TypeScript স্বয়ংক্রিয়ভাবে this.model, this.queryParams, এবং this.config নামে ক্লাসের প্রপার্টি তৈরি করে নিচ্ছে।
// 	1. model: কোন টেবিলে কুয়েরি চলবে (যেমন: prisma.doctor)।
// 	2. queryParams: URL থেকে আসা কুয়েরি অবজেক্ট (req.query)।
// 	3. config: কোন ফিল্ডগুলোতে সার্চ বা ফিল্টার অনুমোদিত, তার কনফিগারেশন।
// • প্রাথমিক অবজেক্ট তৈরি: কনস্ট্রাক্টরের ভেতরে this.query এবং this.countQuery-কে একটি খালি ও পরিচ্ছন্ন প্রাথমিক কাঠামো (where: {}, skip: 0, take: 10) দেওয়া হচ্ছে, যাতে পরবর্তীতে .search(), .filter() বা .paginate() মেথডগুলো কল করলে কোনো undefined এরর না আসে।

//44 
// ১. .search() — আংশিক টেক্সট সার্চ (Partial Search)

// ইউজার যখন সার্চ বক্সে কোনো শব্দ লিখে খোঁজে (যেমন: ?searchTerm=cardio), তখন এই মেথডটি সক্রিয় হয়।
// • কোডের ভেতরের লজিক:
// 	1. এটি this.queryParams.searchTerm এবং this.config.searchableFields চেক করে। যদি searchTerm না থাকে, তবে কোনো কিছু না করেই return this করে পরের মেথডে চলে যায়।
// 	2. searchableFields অ্যারের প্রতিটি ফিল্ডের ওপর .map() চালিয়ে ৩ ধরনের কাঠামো তৈরি করে:
// 		• ১ লেভেল (সরাসরি ফিল্ড): যেমন 'email' ➔ { email: { contains: 'cardio', mode: 'insensitive' } }।
// 		• ২ লেভেল (One-to-One / Many-to-One রিলেশন): যেমন 'user.name' ➔ ডট (.) দিয়ে ভেঙে { user: { name: { contains: 'cardio', mode: 'insensitive' } } } তৈরি করে।
// 		• ৩ লেভেল (Many-to-Many রিলেশন): যেমন 'specialties.specialty.title' ➔ যেহেতু একজন ডাক্তারের একাধিক স্পেশালিটি থাকতে পারে, তাই Prisma-র নিয়ম অনুযায়ী মাঝখানে some যুক্ত করে:typescript
// { specialties: { some: { specialty: { title: { contains: 'cardio', mode: 'insensitive' } } } } }
// Use code with caution.
// 	3. দ্বৈত আপডেট: তৈরি হওয়া সব শর্তের অ্যারেটি this.query.where.OR এবং this.countQuery.where.OR—দুটোতেই বসানো হয়, যাতে findMany এবং count একই শর্তে চলে।

//445 
// ২. .filter() — নির্দিষ্ট ও রেঞ্জ ফিল্টারিং (Exact & Range Filtering)

// নির্দিষ্ট মান (Exact match) বা তুলনামূলক শর্ত (কম/বেশি) দিয়ে ডেটা ছাঁকনি করার জন্য এটি কাজ করে।
// • কোডের ভেতরের লজিক:
// 	1. রিজার্ভড কী বাদ দেওয়া (excludedFields): ['searchTerm', 'page', 'limit', 'sortBy', 'sortOrder', 'fields', 'include']—এই ৭টি প্যারামিটার বাদ দিয়ে URL-এর বাকি সব প্যারামিটার filterParams অবজেক্টে নেওয়া হয়।
// 	2. নিরাপত্তা যাচাই (isAllowedField): config.filterableFields-এ ফিল্ডটির নাম না থাকলে লুপটি return করে সেটি স্কিপ করে (এতে হ্যাকার বা ইউজার সংবেদনশীল ফিল্ড দিয়ে ফিল্টার করতে পারে না)।
// 	3. তিন ধরনের রূপান্তর:
// 		• নেস্টেড রিলেশন (.includes(".")): ?user.status=ACTIVE হলে where.user = { status: 'ACTIVE' } তৈরি করে।
// 		• রেঞ্জ ফিল্টারিং (typeof value === 'object'): URL-এ ?appointmentFee[lt]=500&appointmentFee[gte]=100 আসলে Express সেটিকে { appointmentFee: { lt: '500', gte: '100' } } অবজেক্ট বানায়। এটি parseRangeFilter() কল করে স্ট্রিংগুলোকে নাম্বারে বদলে তৈরি করে: { appointmentFee: { lt: 500, gte: 100 } }।
// 		• সাধারণ মান: ?isDeleted=false হলে parseFilterValue() কল করে স্ট্রিং 'false'-কে আসল বুলিয়ান false-এ বদলে where.isDeleted = false বসায়।

// ৩. .paginate() — পেজিনেশন হিসাব (Pagination)

// একসাথে সব ডেটা লোড না করে পেজ অনুযায়ী ভাগ করে আনার জন্য এটি ব্যবহৃত হয় (যেমন: ?page=3&limit=10)।
// • কোডের ভেতরের লজিক:
// 	1. নিরাপদ পূর্ণসংখ্যা তৈরি: Math.max(1, Math.floor(Number(this.queryParams.page)) || 1)। কেউ যদি URL-এ ?page=-2 বা ?page=abc পাঠায়, তবে এটি ক্র্যাশ না করে ন্যূনতম 1 ধরে নেবে।
// 	2. skip ও take ক্যালকুলেশন:
// 		• this.skip = (page - 1) * limit (কয়টি রেকর্ড বাদ দিতে হবে)।
// 		• this.query.skip = this.skip এবং this.query.take = this.limit (কয়টি রেকর্ড নিতে হবে)।
// 	3. উদাহরণ: page=3 ও limit=10 হলে, (3 - 1) * 10 = 20টি ডেটা বাদ দিয়ে ২১ থেকে ৩০ নম্বর ডেটা আনা হবে।

// ৪. .sort() — ডেটা সাজানো (Sorting)

// কোন কলামের ভিত্তিতে এবং কোন ক্রমে (asc বা desc) ডেটা সাজানো হবে তা নির্ধারণ করে (যেমন: ?sortBy=user.name&sortOrder=asc)।
// • কোডের ভেতরের লজিক:
// 	1. sortBy না থাকলে ডিফল্ট 'createdAt' এবং sortOrder 'asc' না হলে ডিফল্ট 'desc' সেট করে।
// 	2. ডট চেকিং (.):
// 		• সাধারণ ফিল্ড হলে (?sortBy=appointmentFee): this.query.orderBy = { appointmentFee: 'asc' }।
// 		• ২ লেভেল রিলেশন হলে (?sortBy=user.name): this.query.orderBy = { user: { name: 'asc' } }।
// 		• ৩ লেভেল রিলেশন হলে (?sortBy=a.b.c): this.query.orderBy = { a: { b: { c: 'asc' } } }।

// ৫. .fields() — নির্দিষ্ট কলাম নির্বাচন (Field Selection)

// অপ্রয়োজনীয় কলাম বাদ দিয়ে শুধুমাত্র দরকারি ফিল্ডগুলো আনার জন্য এটি ব্যবহৃত হয় (যেমন: ?fields=id,name,email)।
// • কোডের ভেতরের লজিক:
// 	1. কমা (,) দিয়ে স্ট্রিংটি ভেঙে .trim() করে অপ্রয়োজনীয় স্পেস মুছে ফেলে।
// 	2. প্রতিটি ফিল্ডের জন্য this.selectFields[field] = true সেট করে।
// 	3. কনফ্লিক্ট সমাধান: this.query.select = this.selectFields বসানোর ঠিক পরের লাইনেই delete this.query.include চালানো হয়। কারণ Prisma-তে একই কুয়েরিতে select এবং include দুটো একসাথে থাকলে রানটাইম এরর দেয়।

// ৬. .dynamicInclude() — ডাইনামিক রিলেশন জয়েন (Dynamic Relations)

// সার্ভিসে হার্ডকোড না করে ক্লায়েন্টের চাহিদা অনুযায়ী রিলেশনাল টেবিলের ডেটা যুক্ত করার জন্য এটি কাজ করে (যেমন: ?include=appointments,reviews)।
// • কোডের ভেতরের লজিক:
// 	1. গার্ড ক্লজ: যদি আগে .fields() মেথড কল হয়ে থাকে (if (this.selectFields) return this), তবে এটি কোনো কাজ না করেই বেরিয়ে যায়।
// 	2. ডিফল্ট ও রিকোয়েস্টেড ইনক্লুড: প্রথমে defaultInclude অ্যারেতে থাকা রিলেশনগুলো নেয়, এরপর URL-এর ?include=... থেকে আসা নামগুলো কমা দিয়ে ভেঙে includeConfig-এর সাথে মেলায়।
// 	3. কনফিগারেশনে অনুমোদিত রিলেশনগুলোই কেবল this.query.include-এর সাথে মার্জ করা হয়।

// ৭. .execute() — চূড়ান্ত কুয়েরি চালানো (Execution & Meta Calculation)

// এটিই মেথড চেইনের একদম শেষ ধাপ, যা এতক্ষণ ধরে তৈরি হওয়া কুয়েরি অবজেক্টগুলোকে ডেটাবেজে পাঠায়।
// • কোডের ভেতরের লজিক:
// 	1. প্যারালাল এক্সিকিউশন (Promise.all): ডেটাবেজে দুটি আলাদা রিকোয়েস্ট একসাথে পাঠানো হয় যাতে সময় কম লাগে:
// 		• this.model.count(this.countQuery) ➔ ফিল্টার ও সার্চ শর্ত মেনে ডেটাবেজে সর্বমোট কতগুলো রেকর্ড আছে (total)।
// 		• this.model.findMany(this.query) ➔ পেজিনেশন, সর্টিং ও ইনক্লুডসহ বর্তমান পেজের আসল ডেটা (data)।
// 	2. মেটা ডেটা হিসাব: totalPages = Math.ceil(total / this.limit) (যেমন: মোট ৪৫টি ডেটা ও লিমিট ১০ হলে 45 / 10 = 4.5 ➔ Math.ceil করে 5 পেজ)।
// 	3. সবশেষে { data, meta: { page, limit, total, totalPages } } ফরম্যাটে রেজাল্ট রিটার্ন করে।

// একটি বাস্তব উদাহরণ (Input URL ➔ Output Prisma Query)

// ধরুন ফ্রন্টএন্ড থেকে রিকোয়েস্ট আসল:
// GET /doctors?searchTerm=john&gender=MALE&appointmentFee[lt]=1000&page=2&limit=5&sortBy=user.name&sortOrder=asc
// আপনার এই ৭টি মেথড মিলে this.query-কে নিচের রূপ দেবে:
// typescript
// {
//   where: {
//     OR: [
//       { user: { name: { contains: 'john', mode: 'insensitive' } } },
//       { user: { email: { contains: 'john', mode: 'insensitive' } } }
//     ],
//     gender: 'MALE',
//     appointmentFee: { lt: 1000 },
//     isDeleted: false // .where() থেকে আসা
//   },
//   include: {
//     user: true,
//     doctorSpecialty: { include: { specialty: true } }
//   },
//   orderBy: { user: { name: 'asc' } },
//   skip: 5, // (2 - 1) * 5
//   take: 5
// }
// Use code with caution.


//55 deepMerge(target, source)

// ধরুন, আপনার .filter() মেথড ইতোমধ্যে তৈরি করেছে:
// where: { user: { status: 'ACTIVE' } }
// এরপর আপনি .where({ user: { isDeleted: false } }) কল করলেন।
// • সাধারণভাবে অবজেক্ট মার্জ ({ ...target, ...source }) করলে আগের status: 'ACTIVE' মুছে গিয়ে শুধু isDeleted: false থাকত।
// • deepMerge রিকার্সিভভাবে (অবজেক্টের ভেতরে ঢুকে) দুটি অবজেক্টকে একত্রিত করে, ফলে চূড়ান্ত আউটপুট হয়:
// where: { user: { status: 'ACTIVE', isDeleted: false } }—কোনো ডেটাই হারায় না।


//55 parseFilterValue(value)

// URL থেকে আসা সব ডেটাই সাধারণত string টাইপের হয় (যেমন: 'true', '500')। কিন্তু ডেটাবেজে সেগুলো boolean বা number হতে পারে। এই মেথডটি টাইপ ঠিক করে:
// • 'true' বা 'false' স্ট্রিং পেলে সেটিকে আসল বুলিয়ান true বা false বানায়।
// • '500'-এর মতো সংখ্যাসূচক স্ট্রিং পেলে Number('500') করে আসল সংখ্যা 500 বানায়।
// • অ্যারে পেলে (যেমন ?gender=MALE&gender=FEMALE) সেটিকে Prisma-র { in: ['MALE', 'FEMALE'] } ফরম্যাটে রূপান্তর করে।

// 22 parseRangeFilter(value)

// এটি তুলনামূলক অপারেটরগুলো (lt = কম, lte = কম বা সমান, gt = বেশি, gte = বেশি বা সমান, equals, not, contains ইত্যাদি) যাচাই করে:
// • শুধুমাত্র নিরাপদ ও অনুমোদিত Prisma অপারেটরগুলোকেই অনুমোদন দেয় (switch কেসের মাধ্যমে)।
// • ভেতরের স্ট্রিং সংখ্যাগুলোকে আসল নাম্বারে রূপান্তর করে রিটার্ন করে।
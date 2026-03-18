const User = require("../models/user.model.js")
import jwt from "jsonwebtoken"


const generateAccessTokenAndRefreshToken = async(userId)=>{
    try{


        const user = await User.findById(userId)

        const AccessToke = user.generateAccessToken;
        const RefreshToken =user.generateRefreshToke;


        user.RefreshToken = RefreshToken;
        await user.save({ValidateBeforeSave:false})

        return(AccessToke,RefreshToken)

    } catch(err){
        console.log(err)
        return res.status(500).json({
            message:"Token is not generated plese tryt again or later"
        })

    }
} 

function userRegistation(req,res){



    const {userName, email , password} = req.body;

    res.status(200).json({
        email:email,
        userName:userName,
        password:password
    })

    if(userName ===""){
        return res.status(400).json({
            message:"Your userName is empty"
        })
    }

} 

const loginUser =asyncHandler( async(req,res)=>{

    //req.body => data,
    //username or email
    //find the User
    //password check
    //access token and refresh token
    //send cookies

    const {email,userName,password} = req.body;

    if(!userName || !email){
        return res.status(400).json({
        message:"You want either email or userName for loginUser"
    })
    }

    User.findOne({
        $or:[{userName},{email}]
    })

    const isPasswordValid = await User.isPasswordCorrect(password)

    if(!isPasswordValid){
        return res.status(401).json({
            message:"Invalid password please try again"
        })
    }

    const {AccessToke,RefreshToken} = await generateAccessTokenAndRefreshToken(user._id)

    const loginUser= await User.findById(user._id).select("-password -RefreshToken")

    const option = {
        httpOnly:true,
        secure:true
    }

    return res.status(200)
    .cookie("AccessToke",AccessToke,option)
    .cookie("RefreshToken",RefreshToken.option)
    .json({
        message:"Token is created"
    })



    }

    


)

const logOutUser = asyncHandler(async(req,res)=>{
    User.findByIdAndUpdate(
        req.user._id,
        {
            $set :{
                RefreshToken:undefined
            }
        }

        
    )
    return res.status(200)
    .clearCookies("AccessToke")
    .clearCookies("RefreshToken")
    .json({
        message:"User logOut successfullyy"
    })
})


const refresAccessToken = async (req,res)=>{

   const incomingRefreshToken =  req.cookie.RefreshToken || req.body.RefreshToken

   if(!incomingRefreshToken){

    return res.status(401).json({
        mesage:"Unauthrozed User"
    })
   }

   const decoded = jwt.verify(incomingRefreshToken,process.env.JWT_SECTER)


   const user =  await User.findById(decoded?._id)

   if(!user){

    return res.status(401).json({
        mesage:"Invalid RefreshToken"
    })
   }

   if(incomingRefreshToken !== user?.RefreshToken){
    return res.status(401).json({
        mesage:"Invalid refresh Token"
    })
   }
}

const changeCurrentUserPassword = async(req,res)=>{

    const {oldPassword,newPassword} = req.body;

    const user  = await User.findById(req.user?.id);

    await user.isPasswordCorrect(oldPassword)

    if(!isPasswordCorrect){
        return res.status(400).json({
            message:"Invalid password"
        })
    }

    user.password = newPassword
    await user.save({ValidateBeforeSave:false})


    return res.status(200).json({
        message:"Password changed successfullyy"
    })
}


const getCurrentUser = async(req,res)=>{
    return res.status(200).json({
        message:"Current user",
        
    },req.user)
}

const userChannelProfile = async(req,res)=>{

    const {userName} = req.params;

    if(!userName){
        res.status(400).json({
            message:"Username is missings"
        })
    }

    const channel = await User.aggregate([
        {
            $match:{
                username:username?.toLowerCase()
            }
        },
        {
            $lookup:{
                from:"Suprication",
                localfield:"_id",
                foreignfield:"channel",
                as:"suscribers"

            }
            
        },
        {
            $lookup:{
                from:"Suprication",
                localfield:"_id",
                foreignfield:"suscriber",
                as:"suscribers-2"

            }
        },
        {
            $andFields:{
                subscribersCount:{
                    $size:`$suscriber`
                },
                channelsSubscriber_2Count:{
                    $size:"$suscriberto"
                },
                isSuscriber:{
                    $cond:{
                        if:{$in:[req.user?._id,"$suscriber.subscribersCounts"]},
                        then:true,
                        else:false
                    }
                }
            }
        },
        {
            $project:{
                fullname:1,
                username:1,
                subscribersCount:1,
                channelsSubscriber_2Count:1,
                isSuscriber:1,
                avatar:1,
                CoverImage:1,
                email:1

            }
        }


    ])
}

const getWatchHistory  = async(req,res)=>{

    const user = await User.aggregate([
        {
            $match:{
                _id: new mongoose.Type.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localfield:"watchHistory",
                foreignfield:"_id",
                as:"watchHistory",
                pipeline:[
                    {
                        $lookup:{
                            from:"user",
                            localfield:"Owner",
                            foreignfield:"_id",
                            as:"Owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $add:{
                            owner:{
                                $firt:"$owner",

                            }
                        }
                    }
                ]
            }
        }
    ])

    return res.status(200).json({
        message:"this is watch history"
    })
}


export {userRegistation,loginUser,logOutUser}